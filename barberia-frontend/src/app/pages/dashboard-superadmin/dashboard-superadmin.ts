import { Component, OnInit, ViewEncapsulation, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-dashboard-superadmin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-superadmin.html',
  styleUrls: ['./dashboard-superadmin.css'], // <-- CONECTAMOS EL NUEVO CSS AQUÍ
  encapsulation: ViewEncapsulation.None
})
export class DashboardSuperAdmin implements OnInit {
  barberias = signal<any[]>([]);
  
  mostrarModalNuevaBarberia = false;
  mostrarModalGestionAdmins = false;
  
  barberiaSeleccionada: any = null;
  adminsDeBarberiaSeleccionada = signal<any[]>([]);

  nuevoAdminObj = { adminNombre: '', adminEmail: '', adminPassword: '', adminTelefono: '' };

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit() {
    const usuarioStr = localStorage.getItem('usuario');
    if (usuarioStr) {
      const usuario = JSON.parse(usuarioStr);
      if (usuario.rol !== 'SUPERADMIN') {
        this.router.navigate(['/home']);
        return;
      }
      this.cargarBarberias();
    } else {
      this.router.navigate(['/login']);
    }
  }

  cargarBarberias() {
    this.http.get<any[]>('http://localhost:8080/api/barberias').subscribe({
      next: (data) => this.barberias.set(data),
      error: (err) => console.error(err)
    });
  }

  crearNuevaBarberia() {
    if (!this.nuevoAdminObj.adminNombre || !this.nuevoAdminObj.adminEmail || !this.nuevoAdminObj.adminPassword) {
      alert('Llena los datos mínimos del primer administrador.');
      return;
    }

    this.http.post('http://localhost:8080/api/superadmin/barberias', this.nuevoAdminObj).subscribe({
      next: () => {
        alert('Barbería vacía y administrador creados con éxito.');
        this.mostrarModalNuevaBarberia = false;
        this.nuevoAdminObj = { adminNombre: '', adminEmail: '', adminPassword: '', adminTelefono: '' };
        this.cargarBarberias();
      },
      error: () => alert('Error al crear. Verifica que el email no esté repetido.')
    });
  }

  eliminarBarberia(id: number) {
    if (confirm('⚠️ PELIGRO: ¿Estás seguro de eliminar esta barbería y TODO su contenido?')) {
      this.http.delete(`http://localhost:8080/api/superadmin/barberias/${id}`).subscribe({
        next: () => this.cargarBarberias(),
        error: () => alert('Error: Asegúrate de que la barbería no tenga dependencias bloqueantes.')
      });
    }
  }

abrirModalAdmins(barberia: any) {
  this.barberiaSeleccionada = barberia;
  this.mostrarModalGestionAdmins = true;
  this.adminsDeBarberiaSeleccionada.set([]); // Limpia la vista previa
  this.nuevoAdminObj = { adminNombre: '', adminEmail: '', adminPassword: '', adminTelefono: '' };
  this.cargarAdminsDeBarberia(barberia.id);
}

 cargarAdminsDeBarberia(barberiaId: number) {
  this.http.get<any[]>(`http://localhost:8080/api/superadmin/barberias/${barberiaId}/admins`).subscribe({
    next: (data) => this.adminsDeBarberiaSeleccionada.set(data),
    error: (err) => console.error(err)
  });
}

  agregarAdminExtra() {
    if (!this.nuevoAdminObj.adminEmail || !this.nuevoAdminObj.adminPassword) return;
    this.http.post(`http://localhost:8080/api/superadmin/barberias/${this.barberiaSeleccionada.id}/admins`, this.nuevoAdminObj).subscribe({
      next: () => {
        this.nuevoAdminObj = { adminNombre: '', adminEmail: '', adminPassword: '', adminTelefono: '' };
        this.cargarAdminsDeBarberia(this.barberiaSeleccionada.id);
      },
      error: () => alert('Error al crear administrador.')
    });
  }

  eliminarAdmin(adminId: number) {
    if (confirm('¿Eliminar el acceso a este administrador?')) {
      this.http.delete(`http://localhost:8080/api/superadmin/admins/${adminId}`).subscribe({
        next: () => this.cargarAdminsDeBarberia(this.barberiaSeleccionada.id),
        error: () => alert('Error al eliminar admin.')
      });
    }
  }
}