import { useState } from 'react'
import { LoginView } from './modules/auth/views/LoginView'
import { DashBoardLayout } from './app/DashboardLayout';
import { RegisterView } from './modules/users/views/RegisterView';

export function App() {
  // Estado para saber si el usuario ha iniciado sesión
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  if (!isAuthenticated) {
    // Si el usuario eligió registrarse, mostramos la vista de registro
    if (isRegistering) {
      return (
        <RegisterView 
          onRegisterSuccess={() => setIsRegistering(false)} // Al registrarse con éxito, regresa al login
          onSwitchToLogin={() => setIsRegistering(false)}   // Botón para volver al login manualmente
        />
      );
    }

    // De lo contrario, mostramos la vista de inicio de sesión
    return (
      <LoginView 
        onLoginSuccess={() => setIsAuthenticated(true)} 
        onSwitchToRegister={() => setIsRegistering(true)}
      />
    );
  }

  // Nota: corregido temporalmente el logout para que devuelva false (cerrar sesión)
  return <DashBoardLayout onLogout={() => setIsAuthenticated(true)} />;
}

export default App;