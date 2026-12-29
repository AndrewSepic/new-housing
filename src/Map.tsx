import { useRef, useEffect, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import { SearchBox } from '@mapbox/search-js-react'
import metros from './assets/metros.json' with { type: 'json' };
import { useAppContext } from './Providers/AppContext'
import { centerOfMass } from '@turf/turf';

import 'mapbox-gl/dist/mapbox-gl.css'
import './App.css'

const accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN as string
const center: [number, number] = [-98.25238, 37.45909]

function Map() {
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const mapContainerRef = useRef<HTMLDivElement | null>(null)
  const [inputValue, setInputValue] = useState('')
  const [ isMapLoaded, setIsMapLoaded ] = useState(false)
  const { year, selectedFeature } = useAppContext()


  useEffect(() => {

    mapRef.current = new mapboxgl.Map({
      accessToken: accessToken,
      container: mapContainerRef.current!,
	  style: 'mapbox://styles/andrew-sepic-personal/cmwz730m601kt01sa7dci9nwm',
      center: center,
      zoom: 4
    })

    mapRef.current?.on('load', () => {

      mapRef.current?.addSource('metros', {
        'type': 'geojson',
        'data': metros
      })

    //   console.log("metros", metros)

        // mapRef.current?.addLayer({
        //   id: 'metros-circles',
        //   type: 'circle',
        //   source: 'metros',
        //   paint: {
        //     'circle-radius': [
        //       'interpolate', ['linear'], ['sqrt', ['get', 'population']],
        //       244.95,   4,      // sqrt(60,000)
        //       509.90,   10,     // sqrt(260,000)
        //       1581.14,  17      // sqrt(2,500,000) — cap here
        //     ],
        //     'circle-stroke-color': '#FFFFFF',
        //     'circle-stroke-width': 1
        //   }
        // })

		mapRef.current?.addLayer({
          id: 'metros-polygons',
          type: 'fill',
          source: 'metros',
		  layout: {},
          paint: {
            'fill-color': '#3d40a2', // blue color fill
            'fill-opacity': 0.5
          }
        })
		mapRef.current?.addLayer({
			id: 'outline',
            type: 'line',
            source: 'metros',
            'layout': {},
            'paint': {
                'line-color': '#3d40a2',
                'line-width': 3
            }
		})

		mapRef.current?.on('error', (e) => console.log(e.error)) 
     
        setIsMapLoaded(true)
    })

     // Create a popup, but don't add it to the map yet
    // const popup = new mapboxgl.Popup({
    //   closeButton: false,
    //   closeOnClick: false,
    //   offset: [0, -20]
    // });


	// mapRef.current.addInteraction('city-click', {
	// 	type: 'click',
	// 	target: { layerId: 'metros-circles' },
	// 	handler: (e) => {
	// 		if(e.feature !== undefined && mapRef.current !== null) {
	// 			const city = e.feature.properties
	// 			popup
	// 			.setLngLat(e.lngLat)
	// 			.setHTML(`<div>
	// 				<ul>
	// 					<h3>${city.name}, ${city.state}</h3>
	// 					<li>Median Price: ${city.medianPrice}</li>
	// 					<li>Population: ${city.population}</li>
	// 					<li>New Homes Per 1K (2022): ${city.newHomesPer1k22}</li>
	// 					<li>New Homes Per 1K (2024): ${city.newHomesPer1k24}</li>
	// 					<li>Total New Homes (2022): ${city.totalNewHomes22}</li>
	// 					<li>Total New Homes (2024): ${city.totalNewHomes24}</li>
	// 				</ul>
	// 				</div>`)
	// 			.addTo(mapRef.current);
	// 		}
			
	// 	}
	// });
	

    // // Change cursor to pointer when hovering over a layer
    // mapRef.current.addInteraction('mouseenter-interaction', {
    //     type: 'mouseenter',
    //     target: { layerId: 'metros-circles' },
    //     handler: (e) => {

    //          mapRef.current.getCanvas().style.cursor = 'pointer';
    //          // Position the popup at the cursor location and show it
    
    //     }
    // });

    // // Reset cursor when leaving the layer
    // mapRef.current.addInteraction('places-mouseleave-interaction', {
    //     type: 'mouseleave',
    //     target: { layerId: 'metros-circles' },
    //     handler: () => {
    //         mapRef.current.getCanvas().style.cursor = '';
    //     }
    // });



    return () => {
      mapRef.current?.remove()
    }
  }, [])

  useEffect(() => {
    const currentYear = year.includes('22') ? 'newHomesPer1k22' : 'newHomesPer1k24'

    if(isMapLoaded) {
      // mapRef.current?.setPaintProperty('metros-circles', 'circle-color', [
      //           'interpolate',
      //           ['linear'],
      //           ['get', currentYear],
      //           //  0,   '#cde2fb',   // lightest — fewest new homes per 1K
      //             0,  '#86b6ef',
      //             20,  '#3987e5',
      //             40,  '#1c5cab',
      //             60,  '#0d366b'    // darkest — most new homes per 1K
      //       ]
      // )
    }
  }, [year, isMapLoaded])

  useEffect(() => {
		if(selectedFeature === null || !isMapLoaded) return 

    console.log("selectedFeature", selectedFeature)

    const center = centerOfMass(selectedFeature).geometry.coordinates
    console.log(center)

		mapRef.current?.flyTo({
			center: center,
    	zoom: 9
		})

  },[selectedFeature])

  return (
    <div className="w-10/12">
      <div style={{
        margin: '10px 10px 0 0',
        width: 300,
        right: 0,
        top: 0,
        position: 'absolute',
        zIndex: 10,
      }}>
        <SearchBox
          accessToken={accessToken}
          map={mapRef.current ?? undefined}
          mapboxgl={mapboxgl}
          value={inputValue}
          options={{ proximity: center }}
          onChange={(d) => setInputValue(d)}
          marker
        />
      </div>
      <div className="z-0" id='map-container' ref={mapContainerRef} />
    </div>
  )
}

export default Map
