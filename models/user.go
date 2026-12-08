package models

import (
	"context"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/model"
)

const (
	RoleUser       = "user"
	RoleAdmin      = "admin"
	RoleSuperAdmin = "super_admin"
)

var Roles = []string{RoleUser, RoleAdmin, RoleSuperAdmin}

type User struct {
	ID              int64      `json:"id"`
	Name            string     `json:"name"`
	Email           string     `json:"email"`
	Role            string     `json:"role"`
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	Password        string     `json:"-"`
	RememberToken   *string    `json:"-"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}

func RoleIsAdmin(role string) bool {
	return role == RoleAdmin || role == RoleSuperAdmin
}

func (u *User) IsAdmin() bool {
	return u != nil && RoleIsAdmin(u.Role)
}

func (u *User) IsSuperAdmin() bool {
	return u != nil && u.Role == RoleSuperAdmin
}

// Operate protects data-changing operational actions such as syncing feeds
// and recalculating predictions. Regular users have read-only access.
func Operate() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.IsAdmin())
	}
}

// ManageUsers guards the user administration page. Admins may create regular
// users; super admins manage every account.
func ManageUsers() auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		return auth.Allow(user.IsAdmin())
	}
}

// ManageUser decides whether user may edit target's account at all.
func ManageUser(target *User) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if user == nil {
			return auth.Allow(false)
		}
		if user.IsSuperAdmin() {
			return nil
		}
		if user.Role == RoleAdmin && target != nil && target.Role == RoleUser {
			return nil
		}

		return auth.Deny("Anda tidak memiliki akses untuk mengelola akun ini.")
	}
}

// AssignRole decides whether user may give an account the proposed role.
func AssignRole(role string) auth.Ability[User] {
	return func(_ context.Context, user *User) error {
		if user == nil {
			return auth.Allow(false)
		}
		if user.IsSuperAdmin() {
			return nil
		}
		if user.Role == RoleAdmin && role == RoleUser {
			return nil
		}

		return auth.Deny("Anda tidak dapat memberikan peran tersebut.")
	}
}

// ChangeRole combines account access with role assignment and prevents the
// last super admin from being demoted.
func ChangeRole(target *User, role string) auth.Ability[User] {
	return func(ctx context.Context, user *User) error {
		if err := ManageUser(target)(ctx, user); err != nil {
			return err
		}
		if err := AssignRole(role)(ctx, user); err != nil {
			return err
		}
		if target != nil && target.ID == user.ID {
			return auth.Deny("Anda tidak dapat mengubah peran akun sendiri.")
		}
		if target != nil && target.Role == RoleSuperAdmin && role != RoleSuperAdmin {
			count, err := model.Query[User]().WhereEq("role", RoleSuperAdmin).Count(ctx)
			if err != nil {
				return err
			}
			if count <= 1 {
				return auth.Deny("Super admin terakhir tidak dapat diturunkan perannya.")
			}
		}

		return nil
	}
}

// DeleteUser prevents deleting your own account or the last super admin.
func DeleteUser(target *User) auth.Ability[User] {
	return func(ctx context.Context, user *User) error {
		if user != nil && target != nil && target.ID == user.ID {
			return auth.Deny("Anda tidak dapat menghapus akun sendiri.")
		}
		if err := ManageUser(target)(ctx, user); err != nil {
			return err
		}
		if target != nil && target.Role == RoleSuperAdmin {
			count, err := model.Query[User]().WhereEq("role", RoleSuperAdmin).Count(ctx)
			if err != nil {
				return err
			}
			if count <= 1 {
				return auth.Deny("Super admin terakhir tidak dapat dihapus.")
			}
		}

		return nil
	}
}
