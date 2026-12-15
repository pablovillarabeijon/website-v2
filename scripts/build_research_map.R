# Run from the root of the TEST website repository in RStudio.
# install.packages(c("leaflet", "htmlwidgets"))
library(leaflet)
library(htmlwidgets)

# Initial example: city centres for the published Mediterranean and Galician studies.
# Coordinates are approximate city-centre points, not specific study locations.
cities <- data.frame(
  city = c("Barcelona", "València", "Palma", "Granada", "A Coruña", "Santiago de Compostela", "Vigo"),
  lat = c(41.3874, 39.4699, 39.5696, 37.1773, 43.3623, 42.8782, 42.2406),
  lng = c(2.1686, -0.3763, 2.6502, -3.5986, -8.4115, -8.5448, -8.7207),
  group = c(rep("Mediterranean cities", 4), rep("Galician cities", 3))
)
med <- 'https://doi.org/10.1016/j.cities.2026.106859'
gal <- 'https://doi.org/10.1344/sn2026.30.53466'
cities$popup <- ifelse(cities$group == "Mediterranean cities",
  paste0('<strong>', cities$city, '</strong><br>Proximity and rental prices<br><a target="_blank" rel="noopener" href="', med, '">Read the article</a>'),
  paste0('<strong>', cities$city, '</strong><br>Gentrification in medium-sized cities<br><a target="_blank" rel="noopener" href="', gal, '">Read the article</a>'))
cities$popup[cities$city == "Barcelona"] <- paste0(cities$popup[cities$city == "Barcelona"],
  '<br><br>Pedestrianisation and neighbourhood change<br><a target="_blank" rel="noopener" href="https://doi.org/10.1016/j.trd.2025.104718">Sociodemographic change</a><br><a target="_blank" rel="noopener" href="https://doi.org/10.1016/j.apgeog.2026.103947">Commercial change</a>')

m <- leaflet(cities, options = leafletOptions(scrollWheelZoom = FALSE, minZoom = 3)) |>
  addProviderTiles(providers$CartoDB.Positron) |>
  addCircleMarkers(lng = ~lng, lat = ~lat, label = ~city, popup = ~popup,
    radius = 7, color = "#1b737a", weight = 2, fillColor = "#1b737a", fillOpacity = 0.8) |>
  fitBounds(lng1 = min(cities$lng) - 0.8, lat1 = min(cities$lat) - 0.5,
    lng2 = max(cities$lng) + 0.8, lat2 = max(cities$lat) + 0.5)

dir.create("assets/maps", recursive = TRUE, showWarnings = FALSE)
# selfcontained = FALSE avoids needing Pandoc; upload the HTML AND the generated dependency folder.
saveWidget(m, "assets/maps/research-map.html", selfcontained = FALSE,
           title = "Research across cities")
