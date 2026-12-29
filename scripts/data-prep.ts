import { parse } from 'csv-parse'
import * as path from 'path'
import * as fs from 'fs'
import metroBoundaries from '../data/cbsa.json' with { type: 'json'}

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
                    let match = metroBoundaries.features.find(el => el.properties.NAME.includes(c.Metro))
                    if(match !== undefined) {
                         coordinates = match.geometry.coordinates
                     } else {
						// Try first string only 
                        console.log("could not find ", c.Metro)
						// Grand Rapids-Wyoming-Kentwood, MI => Grand Rapids, MI
					const [first, ...rest] = c.Metro.split('-');
					
					let [ _stuff, state] = rest[rest.length - 1].split(',')
					// console.log(rest)
					// if (state === undefined) {
					// 		const [_stuff, state2] = rest[rest.length - 1].split(',')
					// 		state = state2 + '-' + rest[rest.length - 1];
					// 		console.log("state is", state)
					// 	}
	

					const updatedMetro = first + ',' + state
					console.log("updated to", updatedMetro)

					match = metroBoundaries.features.find(el => el.properties.NAME.includes(updatedMetro))
						if(match !== undefined) {
                        	 coordinates = match.geometry.coordinates
                     	} else {
							console.log("Couldn't find:", c.Metro,' or ', updatedMetro)
						}
				

					 }
                } catch(err) {
                    reject(err)
                }
                
                return  {
                    "type": "Feature",
                    "properties": singleCity,
                    "geometry": {
                        "type": "Polygon",
                        "coordinates": coordinates
                    }
                }
            })).then(cities => resolve(cities))
        })
    })

    fs.writeFile('./src/assets/metros.json', JSON.stringify(metroGeojson, null, 2), (err) => {
        if(err) console.error(err);
        else console.log("Wrote Cities geojson")
    })
})()





