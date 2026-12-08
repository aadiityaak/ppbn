package pengguna

import (
	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type CreateForm struct {
	Name                 string `json:"name"`
	Email                string `json:"email" transform:"lowercase"`
	Password             string `json:"password"`
	PasswordConfirmation string `json:"password_confirmation"`
	Role                 string `json:"role"`
}

func (f *CreateForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(120)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]()),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password, rule.Confirmed),
		rule.Field(&f.Role, rule.Required, rule.In(models.Roles...)),
	)
}

type RoleForm struct {
	Role string `json:"role"`
}

func (f *RoleForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Role, rule.Required, rule.In(models.Roles...)),
	)
}

type userRow struct {
	models.User
	CanEdit   bool `json:"can_edit"`
	CanDelete bool `json:"can_delete"`
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.ManageUsers()); err != nil {
		return web.Fail(err)
	}

	users, err := model.Query[models.User]().OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	current := models.CurrentUser(r)
	superAdmins := 0
	counts := map[string]int{}
	for _, user := range users {
		counts[user.Role]++
		if user.Role == models.RoleSuperAdmin {
			superAdmins++
		}
	}

	rows := make([]userRow, 0, len(users))
	for _, user := range users {
		row := userRow{User: user}
		if current != nil && user.ID != current.ID {
			row.CanEdit = current.IsSuperAdmin() || (current.Role == models.RoleAdmin && user.Role == models.RoleUser)
			row.CanDelete = row.CanEdit
		}
		if row.CanDelete && user.Role == models.RoleSuperAdmin && superAdmins <= 1 {
			row.CanDelete = false
		}
		rows = append(rows, row)
	}

	return inertia.Render("Pengguna/Index", inertia.Props{
		"users":    rows,
		"roles":    models.Roles,
		"counts":   counts,
		"total":    len(users),
		"current":  current.ID,
		"is_super": current.IsSuperAdmin(),
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[CreateForm]()
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.AssignRole(form.Role)); err != nil {
		return web.Fail(err)
	}

	hashed, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	user := models.User{
		Name:     form.Name,
		Email:    form.Email,
		Role:     form.Role,
		Password: hashed,
	}
	if err := model.Create(r, &user); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Akun "+user.Email+" berhasil dibuat.")

	return web.Redirect("/pengguna")
}

func Update(r *web.Request) *web.Response {
	target, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[RoleForm]()
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.ChangeRole(&target, form.Role)); err != nil {
		return web.Fail(err)
	}

	if err := model.Update(r, &target, db.Values{"role": form.Role}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Peran "+target.Name+" diubah menjadi "+form.Role+".")

	return web.Redirect("/pengguna")
}

func Destroy(r *web.Request) *web.Response {
	target, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Authorize(r, models.DeleteUser(&target)); err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &target); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Akun "+target.Email+" dihapus.")

	return web.Redirect("/pengguna")
}
