package geo

import "math"

// DistanceKM returns the great-circle distance between two coordinates in kilometers.
func DistanceKM(lat1, lon1, lat2, lon2 float64) float64 {
	const earthRadiusKM = 6371.0

	toRadians := func(degrees float64) float64 { return degrees * math.Pi / 180 }

	dLat := toRadians(lat2 - lat1)
	dLon := toRadians(lon2 - lon1)
	lat1 = toRadians(lat1)
	lat2 = toRadians(lat2)

	a := math.Sin(dLat/2)*math.Sin(dLat/2) + math.Cos(lat1)*math.Cos(lat2)*math.Sin(dLon/2)*math.Sin(dLon/2)

	return 2 * earthRadiusKM * math.Asin(math.Min(1, math.Sqrt(a)))
}

// BoundingBox says whether a coordinate falls within a radius around a center.
func WithinRadius(lat, lon, centerLat, centerLon, radiusKM float64) bool {
	return DistanceKM(lat, lon, centerLat, centerLon) <= radiusKM
}
