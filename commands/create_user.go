package commands

import (
	"context"
	"errors"
	"flag"
	"slices"
	"strings"

	"go.laravel.com/console"
	"go.laravel.com/hash"
	"go.laravel.com/model"

	"app/models"
)

type CreateUser struct {
	name     string
	email    string
	role     string
	password string
}

func (*CreateUser) Name() string { return "user:create" }

func (*CreateUser) Description() string {
	return "Buat akun pengguna dengan peran user, admin, atau super_admin"
}

func (c *CreateUser) Flags(flags *flag.FlagSet) {
	flags.StringVar(&c.name, "name", "", "Nama lengkap pengguna")
	flags.StringVar(&c.email, "email", "", "Alamat email untuk masuk")
	flags.StringVar(&c.role, "role", models.RoleUser, "Peran: user, admin, atau super_admin")
	flags.StringVar(&c.password, "password", "", "Kata sandi minimal 8 karakter (ditanyakan bila kosong)")
}

func (c *CreateUser) Run(ctx context.Context, out *console.Console) error {
	name := strings.TrimSpace(c.name)
	email := strings.ToLower(strings.TrimSpace(c.email))

	if name == "" || email == "" {
		return errors.New("opsi --name dan --email wajib diisi")
	}
	if !slices.Contains(models.Roles, c.role) {
		return errors.New("peran harus salah satu dari: user, admin, super_admin")
	}

	password := c.password
	if password == "" {
		answer, err := out.Secret(ctx, "Kata sandi untuk "+email)
		if err != nil {
			return err
		}
		password = answer
	}
	if len(password) < 8 {
		return errors.New("kata sandi minimal 8 karakter")
	}

	hashed, err := hash.Make(ctx, password)
	if err != nil {
		return err
	}

	user := models.User{Name: name, Email: email, Role: c.role, Password: hashed}
	if err := model.Create(ctx, &user); err != nil {
		return err
	}

	out.Successf("Akun %s (%s) dibuat dengan peran %s.", user.Email, user.Name, user.Role)

	return nil
}
