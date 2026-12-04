import { parse } from 'csv-parse'
import * as path from 'path'
import * as fs from 'fs'
import metroBoundaries from '../data/metro-boundaries.json' with { type: 'json'}

type CsvCityData = {
	Rank: number,
    Metro: string, // US Census - Core based statistical metro area 
    'New housing units authorized per 1k existing homes (2024)': string,
    'New housing units authorized per 1k existing homes (2022)':string,
    'Total new housing units authorized (2024)': string,
    'Total new housing units authorized (2022)': string,
    'Percentage change in housing units authorized (2022–2024)': string,
    'Median home price': string,
    Population: string
}

export type USCityProperties = {
    name: string;
    state: string;
    MetroID: string;
    newHomesPer1k22: number; // 2022
    totalNewHomes22: number // 2022
    newHomesPer1k24: number; // 2024
    totalNewHomes24: number; // 2024
    medianPrice: number | null;
    population: number;
}

( async () => {

    const MAPBOX_ACCESS_TOKEN = process.env.VITE_MAPBOX_ACCESS_TOKEN;

    const __dirname = import.meta.dirname
    const csvFilePath = path.resolve(__dirname, '../data/metros.csv')

    const csvContent = fs.readFileSync(csvFilePath, { encoding: 'utf-8' })
    const toNumber = (s: string) => Number(s.replace(/[$,]/g, ''))

    const metroGeojson = await new Promise((resolve, reject) => {

       parse(csvContent, {
            delimiter: ',',
            columns: true
        }, (error, result: CsvCityData[]) => {
            if(error) {
                console.error(error)
            }

            Promise.all(result.map(async (c) =>  {
                const [city, state] = c.Metro.split(',')
 
                const singleCity:USCityProperties = {
                    name: city,
                    MetroID: c.Metro,
                    state: state.trim(),
                    newHomesPer1k22: toNumber(c['New housing units authorized per 1k existing homes (2022)']),
                    totalNewHomes22: toNumber(c['Total new housing units authorized (2022)']),
                    newHomesPer1k24: toNumber(c['New housing units authorized per 1k existing homes (2024)']),
                    totalNewHomes24: toNumber(c['Total new housing units authorized (2024)']),
                    medianPrice: toNumber(c['Median home price']),
                    population: toNumber(c.Population)
                }

                // Geocode City & State
                let coordinates
                try {
                    const match = metroBoundaries.features.find( el => el.properties.NAME == c.Metro)
                    if(match !== undefined) {
                         coordinates = match.geometry.coordinates
                     }
                } catch(err) {
                    reject(err)
                }
                
                return  {
                    "type": "Feature",
                    "properties": singleCity,
                    "geometry": {
                        "type": "Point",
                        "coordinates": coordinates
                    }
                }
            })).then(cities => resolve(cities))
        })
    })

    fs.writeFile('./data/metros.json', JSON.stringify(metroGeojson, null, 2), (err) => {
        if(err) console.error(err);
        else console.log("Wrote Cities geojson")
    })
})()





