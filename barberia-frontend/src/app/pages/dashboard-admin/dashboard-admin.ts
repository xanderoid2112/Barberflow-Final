import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dashboard-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard-admin.html',
  styleUrls: ['./../dashboard-admin/gestion-empleados/admin-forms.css'], 
  encapsulation: ViewEncapsulation.None
})
export class DashboardAdmin implements OnInit {
  barberiaActual: any = {
    id: null, nombre: '', categoria: '', direccion: '', 
    telefono: '', descripcion: '', imagen: ''
  };
  categoriasChecks = {
    hombres: false, mujeres: false, ninos: false,
    express: false, premium: false, barrio: false
  };

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    const usuarioGuardado = localStorage.getItem('usuario');
    if (usuarioGuardado) {
      const usuario = JSON.parse(usuarioGuardado);
      if (usuario.barberia && usuario.barberia.id) {
        this.cargarDatosBarberia(usuario.barberia.id);
      }
    }
  }
cargarDatosBarberia(id: number) {
    this.http.get(`http://localhost:8080/api/barberias/${id}`).subscribe({
      next: (data: any) => {
        this.barberiaActual = data;
        
        // Cuando llegan los datos, marcamos los checkboxes correctos
        this.sincronizarChecksConString(this.barberiaActual.categoria);
        
        this.cdr.detectChanges(); 
      },
      error: (err) => console.error('Error al cargar la barbería:', err)
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.barberiaActual.imagen = e.target.result;
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);
    }
  }

 guardarCambios() {
    if (!this.barberiaActual.id) return;
    
    // Antes de enviar al backend, unimos los checkboxes en un solo String separado por comas
    this.barberiaActual.categoria = this.sincronizarStringConChecks();
    
    this.http.put(`http://localhost:8080/api/barberias/${this.barberiaActual.id}`, this.barberiaActual).subscribe({
      next: () => alert('¡El perfil de la barbería se ha actualizado con éxito!'),
      error: (err) => {
        console.error(err);
        alert('Hubo un error al guardar los cambios.');
      }
    });
  }
  // --- TRADUCTORES DE CATEGORÍA ---
  
  // Convierte el texto "Hombres, Express" de la BD a checkboxes marcados (true)
  sincronizarChecksConString(categoriaStr: string) {
    if (!categoriaStr) return;
    const catLower = categoriaStr.toLowerCase();
    
    this.categoriasChecks.hombres = catLower.includes('hombre');
    this.categoriasChecks.mujeres = catLower.includes('mujere');
    this.categoriasChecks.ninos = catLower.includes('niño') || catLower.includes('nino');
    this.categoriasChecks.express = catLower.includes('express');
    this.categoriasChecks.premium = catLower.includes('premium');
    this.categoriasChecks.barrio = catLower.includes('barrio');
  }

  // Convierte los checkboxes marcados a un texto "Hombres, Express" para guardar en BD
  sincronizarStringConChecks(): string {
    let seleccionadas = [];
    if (this.categoriasChecks.hombres) seleccionadas.push('Hombres');
    if (this.categoriasChecks.mujeres) seleccionadas.push('Mujeres');
    if (this.categoriasChecks.ninos) seleccionadas.push('Niños');
    if (this.categoriasChecks.express) seleccionadas.push('Express');
    if (this.categoriasChecks.premium) seleccionadas.push('Premium');
    if (this.categoriasChecks.barrio) seleccionadas.push('Barrio');
    
    return seleccionadas.join(', ');
  }
}