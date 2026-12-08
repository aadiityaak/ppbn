package dampak

import (
	"sort"

	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

type ProvinceImpact struct {
	Name       string `json:"name"`
	Affected   int64  `json:"affected"`
	Displaced  int64  `json:"displaced"`
	Casualties int64  `json:"casualties"`
	Events     int64  `json:"events"`
}

type TypeImpact struct {
	Name     string `json:"name"`
	Code     string `json:"code"`
	Affected int64  `json:"affected"`
	Events   int64  `json:"events"`
}

func Index(r *web.Request) *web.Response {
	disasters, err := model.Query[models.Disaster]().
		With("province", "disaster_type", "volcano").
		OrderByDesc("affected_population").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	var affected, displaced, casualties int64
	provinceMap := map[string]*ProvinceImpact{}
	typeMap := map[string]*TypeImpact{}

	for _, d := range disasters {
		affected += d.AffectedPopulation
		displaced += d.DisplacedPopulation
		casualties += d.Casualties

		provinceName := "Lainnya"
		if d.Province != nil {
			provinceName = d.Province.Name
		}
		row, ok := provinceMap[provinceName]
		if !ok {
			row = &ProvinceImpact{Name: provinceName}
			provinceMap[provinceName] = row
		}
		row.Affected += d.AffectedPopulation
		row.Displaced += d.DisplacedPopulation
		row.Casualties += d.Casualties
		row.Events++

		typeName, typeCode := "Lainnya", ""
		if d.DisasterType != nil {
			typeName, typeCode = d.DisasterType.Name, d.DisasterType.Code
		}
		typeRow, ok := typeMap[typeCode+typeName]
		if !ok {
			typeRow = &TypeImpact{Name: typeName, Code: typeCode}
			typeMap[typeCode+typeName] = typeRow
		}
		typeRow.Affected += d.AffectedPopulation
		typeRow.Events++
	}

	provinces := make([]ProvinceImpact, 0, len(provinceMap))
	for _, row := range provinceMap {
		provinces = append(provinces, *row)
	}
	sort.Slice(provinces, func(i, j int) bool { return provinces[i].Affected > provinces[j].Affected })

	types := make([]TypeImpact, 0, len(typeMap))
	for _, row := range typeMap {
		types = append(types, *row)
	}
	sort.Slice(types, func(i, j int) bool { return types[i].Affected > types[j].Affected })

	return inertia.Render("Dampak/Index", inertia.Props{
		"disasters":  disasters,
		"provinces":  provinces,
		"types":      types,
		"affected":   affected,
		"displaced":  displaced,
		"casualties": casualties,
		"events":     len(disasters),
	})
}
