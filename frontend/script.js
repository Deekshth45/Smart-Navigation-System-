const locations = {
    "College": [16.45605, 80.53816],
    "Railway Station": [16.46300, 80.54500],
    "Bus Stand": [16.45000, 80.53000],
    "Shopping Mall": [16.46100, 80.52600],
    "Airport": [16.44500, 80.54800],
    "Hospital": [16.44900, 80.54500]
};

const graph = {
    "College": [
        { node: "Railway Station", distance: 5 },
        { node: "Bus Stand", distance: 3 }
    ],
    "Railway Station": [
        { node: "College", distance: 5 },
        { node: "Shopping Mall", distance: 2 }
    ],
    "Bus Stand": [
        { node: "College", distance: 3 },
        { node: "Shopping Mall", distance: 4 },
        { node: "Airport", distance: 12 }
    ],
    "Shopping Mall": [
        { node: "Railway Station", distance: 2 },
        { node: "Bus Stand", distance: 4 },
        { node: "Airport", distance: 6 },
        { node: "Hospital", distance: 8 }
    ],
    "Airport": [
        { node: "Shopping Mall", distance: 6 },
        { node: "Bus Stand", distance: 12 },
        { node: "Hospital", distance: 3 }
    ],
    "Hospital": [
        { node: "Airport", distance: 3 },
        { node: "Shopping Mall", distance: 8 }
    ]
};

function findShortestPath(start, end) {
    const distances = {};
    const previous = {};
    const unvisited = new Set(Object.keys(graph));

    for (const node of unvisited) {
        distances[node] = Infinity;
        previous[node] = null;
    }

    distances[start] = 0;

    while (unvisited.size > 0) {
        let current = null;

        for (const node of unvisited) {
            if (
                current === null ||
                distances[node] < distances[current]
            ) {
                current = node;
            }
        }

        if (current === null || distances[current] === Infinity) {
            break;
        }

        if (current === end) {
            break;
        }

        unvisited.delete(current);

        for (const edge of graph[current]) {
            if (!unvisited.has(edge.node)) {
                continue;
            }

            const newDistance =
                distances[current] + edge.distance;

            if (newDistance < distances[edge.node]) {
                distances[edge.node] = newDistance;
                previous[edge.node] = current;
            }
        }
    }

    if (distances[end] === Infinity) {
        return null;
    }

    const path = [];
    let current = end;

    while (current !== null) {
        path.unshift(current);
        current = previous[current];
    }

    return {
        path: path,
        distance: distances[end]
    };
}

if (typeof L === "undefined" || !L.Routing) {
    throw new Error(
        "Leaflet or Leaflet Routing Machine is not loaded. Check index.html script tags."
    );
}


const map = L.map("map").setView(
    [16.45605, 80.53816],
    15
);

L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }
).addTo(map);


const markers = [];
const markerBounds = L.latLngBounds([]);

for (const [name, coordinates] of Object.entries(locations)) {
    const marker = L.marker(coordinates)
        .addTo(map)
        .bindPopup(name);

    markers.push(marker);
    markerBounds.extend(coordinates);
}

map.fitBounds(markerBounds, {
    padding: [40, 40]
});


let routingControl = null;


document.getElementById("findRoute").addEventListener(
    "click",
    function () {
        const source =
            document.getElementById("source").value;

        const destination =
            document.getElementById("destination").value;

        const message =
            document.getElementById("message");

        if (!source || !destination) {
            message.textContent =
                "Please select both source and destination.";
            return;
        }

        if (source === destination) {
            message.textContent =
                "Source and destination cannot be the same.";
            return;
        }

        const result = findShortestPath(source, destination);

        if (!result) {
            message.textContent = "No route found.";
            return;
        }

        message.textContent =
            "Calculating the best route...";

        document.getElementById("directionsList").innerHTML =
            "<p>Loading turn-by-turn directions...</p>";

        document.getElementById("emptyState")
            .classList.add("hidden");

        document.getElementById("routeResult")
            .classList.remove("hidden");

        document.getElementById("distance").textContent =
            result.distance + " km";

        document.getElementById("routePath").textContent =
            result.path.join(" → ");

      
        if (routingControl) {
            map.removeControl(routingControl);
            routingControl = null;
        }

        const routeWaypoints = result.path.map(
            function (locationName) {
                return L.latLng(locations[locationName]);
            }
        );

     
        routingControl = L.Routing.control({
            waypoints: routeWaypoints,

            router: L.Routing.osrmv1({
                serviceUrl:
                    "https://router.project-osrm.org/route/v1"
            }),

            lineOptions: {
                styles: [
                    {
                        color: "#2563eb",
                        weight: 6,
                        opacity: 0.9
                    }
                ]
            },

            createMarker: function () {
                return null;
            },

            addWaypoints: false,
            draggableWaypoints: false,
            show: false,
            fitSelectedRoutes: true
        });

        
        routingControl.on("routesfound", function (event) {
            const route = event.routes[0];

            const roadDistanceKm =
                (route.summary.totalDistance / 1000).toFixed(1);

            const totalMinutes =
                Math.round(route.summary.totalTime / 60);

            const hours =
                Math.floor(totalMinutes / 60);

            const minutes =
                totalMinutes % 60;

            document.getElementById("roadDistance")
                .textContent = roadDistanceKm + " km";

            document.getElementById("travelTime")
                .textContent = hours > 0
                    ? hours + " hr " + minutes + " min"
                    : minutes + " min";

            const directionsList =
                document.getElementById("directionsList");

            directionsList.innerHTML = "";

            if (
                route.instructions &&
                route.instructions.length > 0
            ) {
                route.instructions.forEach(
                    function (instruction, index) {
                        const directionItem =
                            document.createElement("div");

                        directionItem.className = "route-step";

                        directionItem.textContent =
                            (index + 1) + ". " +
                            instruction.text +
                            " (" +
                            (instruction.distance / 1000).toFixed(2) +
                            " km)";

                        directionsList.appendChild(directionItem);
                    }
                );
            } else {
                directionsList.textContent =
                    "No detailed directions available.";
            }

            message.textContent =
                "Route calculated successfully!";
        });

        routingControl.on("routingerror", function () {
            message.textContent =
                "Unable to find a road route. Please try different locations.";

            document.getElementById("roadDistance")
                .textContent = "Unavailable";

            document.getElementById("travelTime")
                .textContent = "Unavailable";

            document.getElementById("directionsList").textContent =
                "Directions could not be loaded. Please try again.";
        });

        
        routingControl.addTo(map);
    }
);


document.getElementById("swapLocations").addEventListener(
    "click",
    function () {
        const source =
            document.getElementById("source");

        const destination =
            document.getElementById("destination");

        const temp = source.value;

        source.value = destination.value;
        destination.value = temp;

        document.getElementById("message").textContent = "";
    }
);


document.getElementById("clearRoute").addEventListener(
    "click",
    function () {
        if (routingControl) {
            map.removeControl(routingControl);
            routingControl = null;
        }

        document.getElementById("source").value = "";
        document.getElementById("destination").value = "";

        document.getElementById("message").textContent = "";

        document.getElementById("routeResult")
            .classList.add("hidden");

        document.getElementById("emptyState")
            .classList.remove("hidden");

        document.getElementById("distance").textContent = "0 km";
        document.getElementById("roadDistance").textContent = "0 km";
        document.getElementById("travelTime").textContent = "0 min";

        document.getElementById("routePath").innerHTML = "";

        document.getElementById("directionsList").innerHTML =
            "<p>Find a route to see directions.</p>";

        map.fitBounds(markerBounds, {
            padding: [40, 40]
        });
    }
);
