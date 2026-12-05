import metros from './assets/metros.json'
import { useAppContext } from './Providers/AppContext'
import type { ChangeEvent } from 'react'
import { useState } from 'react'
import type { USCityProperties } from '../scripts/data-prep'

export type MetroFeature = {
	type: string,
  	geometry: {
    	type: string,
    	coordinates:[number, number],
 	 },
  	properties: USCityProperties,
}

function sortMetros(metros:MetroFeature[], year: string): MetroFeature[] {
	const key = year === '2022' ? 'newHomesPer1k22' : 'newHomesPer1k24'
	return metros.sort((a,b) => Number(b.properties[key]) - Number(a.properties[key]))
}

const UISidebar = ({}) => {
    const { year, setYear, setSelectedFeature } = useAppContext()
	const [ searchInput, setSearchInput ] = useState('')

    function handleYearChange(e:ChangeEvent<HTMLSelectElement>) {
        setYear(e.target.value)
    }

	function handleSearch(e:ChangeEvent<HTMLInputElement>) {
		setSearchInput(e.target.value)
	}

	

	const sorted = sortMetros(metros.features as MetroFeature[], year);
	
	// Rank is derived by sorted value of each years newHousesPer1K & stored so that rank
	// persists filtering
	const rank = Object.fromEntries(sorted.map((metro, idx) => [metro.properties.name, idx +1]))

	console.log('rank', rank)
	
	const filtered = searchInput !== '' 
		? sorted.filter(m => m.properties.name.toLowerCase().includes(searchInput.toLowerCase()))
		: sorted

	console.log(sorted)

    return (
        <div className='w-2/12 flex flex-col bg-white px-4 py-4'>
           	<h1 className="text-gray-900 font-bold text-xl mb-4">🏠🇺🇸 U.S. New Housing Starts</h1>
       
            <h3 className="text-xl font-bold mb-4">Filters</h3>
           
		   <div className="mb-4">
				<label htmlFor="yearSelect" className="mr-2 text-l font-bold">Choose Year</label>
				<select 
					id="yearSelect"
					className="block w-full px-4 py-2 rounded-md border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
					onChange={handleYearChange}>
					<option>2022</option>
					<option>2024</option>
				</select>
		   </div>

			<div className="mb-4">
				<label htmlFor="filter" className="text-l font-bold">Filter</label>
				<input 
					id="filter"
					className="w-full px-4 py-2 border border-gray-300  bg-gray-50 rounded-md focus:border-blue-500 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 outline-none transition-all"
					onChange={handleSearch} 
					placeholder="Filter results.." 
					value={searchInput}/>
			</div>
			
            <label className="mr-2 text-l font-bold">Metros</label>
            <div className="overflow-scroll h-full">
                {filtered.map( (metro, i) => (
                    <div 
						className="border-2 border-orange-300 rounded-md mb-4 flex flex-col bg-amber-50 px-2 py-2 cursor-pointer hover:bg-amber-100"
						onClick={() => setSelectedFeature(metro)}>
                        <div className="text-xs">Rank: {rank[metro.properties.name]}</div>
                        <div>{metro.properties.name}, {metro.properties.state}</div>
                    </div>
                ))} 

            </div>


        </div>
    )
}

export default UISidebar