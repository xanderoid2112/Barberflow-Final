import { Component, OnInit, ViewEncapsulation, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {  Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-gestion-empleados',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-empleados.html',
  styleUrls: ['./admin-forms.css'],
  encapsulation: ViewEncapsulation.None
})


export class GestionEmpleados implements OnInit {
  empleadosLista = signal<any[]>([]);
  barberiaId: number | null = null;

  empleadoActual: any = {
    nombre: '', email: '', telefono: '', password: '', 
    especialidad: '', descripcion: ''
  };

  // --- LÓGICA DEL MODAL DE HORARIOS ---
  mostrarModalHorarios: boolean = false;
  diasSemana: string[] = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  
  // Generamos los bloques cada 30 min (Puedes ajustar esto según abra/cierre la barbería)
  horasDisponibles: string[] = [
    '08:00 AM', '08:30 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
    '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '01:00 PM', '01:30 PM',
    '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM',
    '05:00 PM', '05:30 PM', '06:00 PM', '06:30 PM', '07:00 PM', '07:30 PM', '08:00 PM'
  ];

  // Diccionario para guardar qué horas se seleccionaron cada día
  horariosSeleccionados: { [dia: string]: string[] } = {
    'Lunes': [], 'Martes': [], 'Miércoles': [], 'Jueves': [],
    'Viernes': [], 'Sábado': [], 'Domingo': []
  };

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit() {
    const usuarioGuardado = localStorage.getItem('usuario');
    if (usuarioGuardado) {
      const usuario = JSON.parse(usuarioGuardado);
      if (usuario.rol !== 'ADMIN') {
         alert('Acceso denegado. Solo administradores.');
         this.router.navigate(['/home']);
         return;
      }
      this.barberiaId = usuario.barberia?.id || 1; 
      this.cargarEmpleados();
    } else {
      this.router.navigate(['/login']);
    }
  }

  // Enciende o apaga la hora seleccionada
  toggleHorario(dia: string, hora: string) {
    const index = this.horariosSeleccionados[dia].indexOf(hora);
    if (index > -1) {
      this.horariosSeleccionados[dia].splice(index, 1); // Lo quita si ya estaba
    } else {
      this.horariosSeleccionados[dia].push(hora); // Lo agrega si no estaba
    }
  }

  // Revisa si el botón debe pintarse de verde
  esHorarioSeleccionado(dia: string, hora: string): boolean {
    return this.horariosSeleccionados[dia].includes(hora);
  }

  copiarHorarioLunes() {
    // Verificamos si el lunes tiene al menos una hora seleccionada
    if (this.horariosSeleccionados['Lunes'].length === 0) {
      alert('Primero debes seleccionar algunas horas en el día Lunes para poder copiarlas.');
      return;
    }

    // Clonamos el arreglo del lunes para no crear referencias cruzadas
    const horarioLunes = [...this.horariosSeleccionados['Lunes']];
    
    // Lo pegamos en el resto de la semana
    const otrosDias = ['Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    for (const dia of otrosDias) {
      this.horariosSeleccionados[dia] = [...horarioLunes];
    }
  }

  // Cuenta el total de horas seleccionadas para mostrarlas en la UI
  contarHorariosTotal(): number {
    let total = 0;
    for (const dia of this.diasSemana) {
      total += this.horariosSeleccionados[dia].length;
    }
    return total;
  }

  cargarEmpleados() {
    this.http.get<any[]>(`http://localhost:8080/api/barberos/barberia/${this.barberiaId}`).subscribe({
      next: (data) => this.empleadosLista.set(data),
      error: (err) => console.error('Error al cargar empleados:', err)
    });
  }

guardarEmpleado() {
    // Si NO tiene ID (es nuevo), exigimos contraseña. Si tiene ID (edición), puede estar vacía.
    if (!this.empleadoActual.nombre || !this.empleadoActual.email || (!this.empleadoActual.id && !this.empleadoActual.password)) {
      alert('Nombre, Email y Contraseña (si es nuevo) son obligatorios.');
      return;
    }

    const horariosArray: string[] = [];
    for (const dia of this.diasSemana) {
      const horasDelDia = this.horariosSeleccionados[dia].sort((a, b) => this.horasDisponibles.indexOf(a) - this.horasDisponibles.indexOf(b));
      for (const hora of horasDelDia) {
        horariosArray.push(`${dia} - ${hora}`);
      }
    }

    const payload = {
      nombre: this.empleadoActual.nombre,
      email: this.empleadoActual.email,
      telefono: this.empleadoActual.telefono,
      password: this.empleadoActual.password,
      especialidad: this.empleadoActual.especialidad,
      descripcion: this.empleadoActual.descripcion,
      horarios: horariosArray 
    };

    // DECISIÓN: ¿Crear o Actualizar?
    if (this.empleadoActual.id) {
      // 🟢 TIENE ID -> ACTUALIZAR (PUT)
      this.http.put(`http://localhost:8080/api/barberos/${this.empleadoActual.id}`, payload).subscribe({
        next: () => {
          this.cargarEmpleados();
          this.limpiarFormulario();
          alert('Datos del barbero actualizados con éxito.');
        },
        error: (err) => {
          console.error(err);
          alert('Error al actualizar el barbero.');
        }
      });
    } else {
      // 🔵 NO TIENE ID -> CREAR NUEVO (POST)
      this.http.post(`http://localhost:8080/api/barberos/barberia/${this.barberiaId}`, payload).subscribe({
        next: () => {
          this.cargarEmpleados();
          this.limpiarFormulario();
          alert('Empleado registrado y cuenta creada con éxito.');
        },
        error: (err) => {
          console.error(err);
          alert('Hubo un error al guardar. Asegúrate de que el email no esté ya registrado.');
        }
      });
    }
  }

  eliminarEmpleado(id: number) {
    if (confirm('¿Eliminar perfil de este barbero?')) {
      this.http.delete(`http://localhost:8080/api/barberos/${id}`).subscribe({
        next: () => this.cargarEmpleados(),
        error: () => alert('No se puede eliminar porque tiene citas asociadas.')
      });
    }
  }
  

  limpiarFormulario() {
    this.empleadoActual = {
      nombre: '', email: '', telefono: '', password: '', 
      especialidad: '', descripcion: ''
    };
    this.horariosSeleccionados = {
      'Lunes': [], 'Martes': [], 'Miércoles': [], 'Jueves': [],
      'Viernes': [], 'Sábado': [], 'Domingo': []
    };
  }

  // --- VARIABLES PARA EL MODAL DE SOLO LECTURA ---
  mostrarModalVerHorarios: boolean = false;
  barberoViendo: string = '';
  horariosViendo: { [dia: string]: string[] } = {
    'Lunes': [], 'Martes': [], 'Miércoles': [], 'Jueves': [],
    'Viernes': [], 'Sábado': [], 'Domingo': []
  };

  // --- NUEVAS FUNCIONES DE LA TABLA ---

  // Abre el modal de lectura y traduce la lista de textos a los bloques visuales
  verHorarios(empleado: any) {
    this.barberoViendo = empleado.nombre;
    
    // Vaciamos el diccionario
    this.horariosViendo = {
      'Lunes': [], 'Martes': [], 'Miércoles': [], 'Jueves': [],
      'Viernes': [], 'Sábado': [], 'Domingo': []
    };

    // Transformamos "Lunes - 10:00 AM" a nuestro diccionario visual
    if (empleado.horarios) {
      empleado.horarios.forEach((h: string) => {
        const partes = h.split(' - ');
        if (partes.length === 2) {
          const dia = partes[0].trim();
          const hora = partes[1].trim();
          if (this.horariosViendo[dia]) {
            this.horariosViendo[dia].push(hora);
          }
        }
      });
    }
    
    this.mostrarModalVerHorarios = true;
  }

editarEmpleado(empleado: any) {
    this.empleadoActual = {
      id: empleado.id, // ¡Atrapamos el ID! Esto le dirá a guardarEmpleado que es una edición
      nombre: empleado.nombre,
      email: empleado.usuario?.email,
      telefono: empleado.usuario?.telefono,
      password: '', // Lo dejamos en blanco para no sobreescribir si no quieren cambiarla
      especialidad: empleado.especialidad,
      descripcion: empleado.descripcion
    };
    
    // Reseteamos y llenamos el diccionario visual de horarios
    this.horariosSeleccionados = {
      'Lunes': [], 'Martes': [], 'Miércoles': [], 'Jueves': [],
      'Viernes': [], 'Sábado': [], 'Domingo': []
    };

    if (empleado.horarios) {
      empleado.horarios.forEach((h: string) => {
        const partes = h.split(' - ');
        if (partes.length === 2) {
          const dia = partes[0].trim();
          const hora = partes[1].trim();
          if (this.horariosSeleccionados[dia]) {
            this.horariosSeleccionados[dia].push(hora);
          }
        }
      });
    }
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}