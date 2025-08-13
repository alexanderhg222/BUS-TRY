import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_BACKEND_URL;

// Components
const Navbar = ({ user, onLogout, onLoginClick, onAdminClick }) => {
  return (
    <nav className="bg-red-500 text-white p-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <div className="text-2xl font-bold">RedBus</div>
          <span className="text-sm">Perú</span>
        </div>
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              <span>Hola, {user.name}</span>
              {user.role === 'admin' && (
                <button 
                  onClick={onAdminClick}
                  className="bg-red-600 px-3 py-1 rounded text-sm hover:bg-red-700"
                >
                  Admin Panel
                </button>
              )}
              <button onClick={onLogout} className="bg-red-600 px-3 py-1 rounded text-sm hover:bg-red-700">
                Cerrar Sesión
              </button>
            </>
          ) : (
            <button 
              onClick={onLoginClick}
              className="bg-red-600 px-3 py-1 rounded text-sm hover:bg-red-700"
            >
              Iniciar Sesión
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

const LoginModal = ({ isOpen, onClose, onLogin }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: ''
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const endpoint = isLoginMode ? '/api/auth/login' : '/api/auth/register';
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Error en el servidor');
      }

      const data = await response.json();
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLogin(data.user);
      onClose();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-8 rounded-lg w-96">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">
            {isLoginMode ? 'Iniciar Sesión' : 'Registrarse'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ×
          </button>
        </div>

        {/* Admin credentials info */}
        <div className="bg-red-50 border-2 border-red-200 p-4 rounded-lg mb-6">
          <div className="text-center">
            <h3 className="font-bold text-red-700 text-lg mb-3">🔑 CREDENCIALES DE ADMINISTRADOR</h3>
            <div className="bg-white p-3 rounded border border-red-300">
              <p className="font-semibold text-red-600 mb-1">📧 Email: admin@redbus.com</p>
              <p className="font-semibold text-red-600">🔒 Contraseña: admin123</p>
            </div>
            <p className="text-red-600 text-sm mt-2 italic">👆 Usa estas credenciales para acceder al panel de administrador</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">Contraseña</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
              required
            />
          </div>

          {!isLoginMode && (
            <>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Nombre</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  required
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700">Teléfono</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                />
              </div>
            </>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-red-500 text-white py-2 px-4 rounded-md hover:bg-red-600"
          >
            {isLoginMode ? 'Iniciar Sesión' : 'Registrarse'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            onClick={() => setIsLoginMode(!isLoginMode)}
            className="text-red-500 hover:text-red-600"
          >
            {isLoginMode ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
          </button>
        </div>
      </div>
    </div>
  );
};

const SearchForm = ({ onSearch, departments }) => {
  const [searchData, setSearchData] = useState({
    origin: '',
    destination: '',
    date: '',
    passengers: 1
  });

  const today = new Date().toISOString().split('T')[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchData.origin && searchData.destination && searchData.date) {
      onSearch(searchData);
    }
  };

  return (
    <div className="bg-gradient-to-r from-pink-400 to-red-400 min-h-screen relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-white rounded-full opacity-20"></div>
      <div className="absolute top-40 right-20 w-16 h-16 bg-white rounded-full opacity-20"></div>
      <div className="absolute bottom-20 left-20 w-24 h-24 bg-white rounded-full opacity-20"></div>
      
      <div className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-white mb-4">
            La plataforma número 1 del mundo en venta de pasajes de bus
          </h1>
          <div className="text-6xl font-bold text-orange-400 mb-8" style={{fontFamily: 'cursive'}}>
            El Mejor Viaje
          </div>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Desde</label>
              <select
                value={searchData.origin}
                onChange={(e) => setSearchData({...searchData, origin: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                required
              >
                <option value="">Seleccionar origen</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hasta</label>
              <select
                value={searchData.destination}
                onChange={(e) => setSearchData({...searchData, destination: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                required
              >
                <option value="">Seleccionar destino</option>
                {departments.filter(dept => dept !== searchData.origin).map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Fecha de ida</label>
              <input
                type="date"
                value={searchData.date}
                min={today}
                onChange={(e) => setSearchData({...searchData, date: e.target.value})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Pasajeros</label>
              <select
                value={searchData.passengers}
                onChange={(e) => setSearchData({...searchData, passengers: parseInt(e.target.value)})}
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              >
                {[1,2,3,4,5,6].map(num => (
                  <option key={num} value={num}>{num} pasajero{num > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="bg-red-500 text-white px-8 py-2 rounded-md hover:bg-red-600 font-medium"
            >
              BUSCAR
            </button>
          </form>
        </div>

        {/* Offers Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-white mb-8 text-center">OFERTAS</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            <div className="bg-teal-500 text-white p-6 rounded-lg text-center">
              <div className="text-lg font-bold mb-2">¡Ahorra hasta 10%!</div>
              <div className="text-sm mb-4">Válido hasta 30 Nov</div>
              <div className="bg-white text-teal-500 px-4 py-2 rounded inline-block font-bold">
                PRIMER
              </div>
            </div>
            <div className="bg-orange-500 text-white p-6 rounded-lg text-center">
              <div className="text-lg font-bold mb-2">¡Ahorra hasta 20% en tu primera compra!</div>
              <div className="text-sm mb-4">Válido hasta 31 Ago</div>
              <div className="bg-white text-orange-500 px-4 py-2 rounded inline-block font-bold">
                ANTICIPO
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ScheduleList = ({ schedules, onSelectSchedule, searchData }) => {
  const [filters, setFilters] = useState({
    departureTime: '',
    arrivalTime: '',
    priceRange: '',
    serviceType: '',
    company: ''
  });

  const [showFilters, setShowFilters] = useState(false);

  const filteredSchedules = schedules.filter(schedule => {
    if (filters.departureTime) {
      const hour = parseInt(schedule.departure_time.split(':')[0]);
      if (filters.departureTime === 'morning' && (hour < 6 || hour >= 12)) return false;
      if (filters.departureTime === 'afternoon' && (hour < 12 || hour >= 18)) return false;
      if (filters.departureTime === 'evening' && (hour < 18)) return false;
    }
    if (filters.serviceType && schedule.service_type !== filters.serviceType) return false;
    if (filters.company && schedule.bus.company !== filters.company) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm p-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="font-medium">{searchData.origin} [Todos]</span>
              <span>→</span>
              <span className="font-medium">{searchData.destination} [Todos]</span>
              <span className="bg-gray-200 px-2 py-1 rounded text-sm">{searchData.date}</span>
              <button className="text-blue-500 text-sm">Cambiar</button>
            </div>
            <button className="text-blue-500 text-sm">+ Regreso</button>
          </div>
        </div>
      </div>

      {/* Promotional banners */}
      <div className="bg-white p-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="bg-pink-500 text-white p-4 rounded-lg text-center">
              <div className="text-sm font-bold">Cancelación gratuita</div>
            </div>
            <div className="bg-purple-500 text-white p-4 rounded-lg text-center">
              <div className="text-sm font-bold">20% off</div>
              <div className="text-xs">para todos los autobuses</div>
            </div>
            <div className="bg-blue-100 text-gray-700 p-4 rounded-lg text-center">
              <div className="text-sm font-bold">Grupo ideal</div>
              <div className="text-xs">30% de dcto</div>
            </div>
            <div className="bg-blue-500 text-white p-4 rounded-lg text-center">
              <div className="text-sm font-bold">Primera</div>
              <div className="text-xs">10% off</div>
            </div>
            <div className="bg-purple-900 text-white p-4 rounded-lg text-center">
              <div className="text-sm font-bold">Ofertas de tendencia</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="flex gap-6">
          {/* Filters Sidebar */}
          <div className="w-64 bg-white rounded-lg shadow-sm p-4">
            <h3 className="font-bold mb-4">Filtrar</h3>
            
            <div className="mb-6">
              <h4 className="font-medium mb-2">HORA DE SALIDA</h4>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="departureTime"
                    value="morning"
                    onChange={(e) => setFilters({...filters, departureTime: e.target.value})}
                    className="mr-2"
                  />
                  <span className="text-sm">Antes de las 6 am (6)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="departureTime"
                    value="afternoon"
                    onChange={(e) => setFilters({...filters, departureTime: e.target.value})}
                    className="mr-2"
                  />
                  <span className="text-sm">6 am a 12 pm (22)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="departureTime"
                    value="evening"
                    onChange={(e) => setFilters({...filters, departureTime: e.target.value})}
                    className="mr-2"
                  />
                  <span className="text-sm">12 pm a 6 pm (22)</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="departureTime"
                    value="night"
                    onChange={(e) => setFilters({...filters, departureTime: e.target.value})}
                    className="mr-2"
                  />
                  <span className="text-sm">Después de las 6 pm (13)</span>
                </label>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-medium mb-2">TERMINAL DE SALIDA</h4>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  <span className="text-sm">Terminal Atocongo (10)</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  <span className="text-sm">La Victoria (57)</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  <span className="text-sm">Terminal Terrestre P... (9)</span>
                </label>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="font-medium mb-2">SERVICIOS</h4>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  <span className="text-sm">Asientos reclinables (39)</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  <span className="text-sm">Asiento reclinable 160° (12)</span>
                </label>
              </div>
            </div>
          </div>

          {/* Schedule Results */}
          <div className="flex-1">
            <div className="mb-4">
              <p className="text-gray-600">{filteredSchedules.length} Buses encontrados</p>
            </div>

            {filteredSchedules.map((schedule) => (
              <div key={schedule.id} className="bg-white rounded-lg shadow-sm p-6 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-6">
                    {/* Bus Company Logo */}
                    <div className="w-20 h-16">
                      <div className="bg-red-500 text-white p-2 rounded text-center">
                        <div className="font-bold text-sm">PeruBus</div>
                      </div>
                    </div>

                    {/* Trip Details */}
                    <div>
                      <div className="font-bold text-lg">{schedule.bus.company}</div>
                      <div className="text-sm text-gray-600 mb-2">{schedule.service_type}</div>
                      <div className="flex items-center space-x-4 text-sm">
                        <div className="flex items-center space-x-2">
                          <span className="w-4 h-4 bg-blue-500 rounded-full"></span>
                          <span>Televisión compartida</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className="w-4 h-4 bg-blue-500 rounded-full"></span>
                          <span>Reclinación de 120°</span>
                        </div>
                        <span className="text-red-500 text-xs">reoffromo para el viaje de retorno</span>
                      </div>
                    </div>
                  </div>

                  {/* Time and Details */}
                  <div className="text-center">
                    <div className="font-bold text-2xl">{schedule.departure_time}</div>
                    <div className="text-sm text-gray-600">{schedule.duration}</div>
                    <div className="text-sm">{schedule.arrival_time}</div>
                  </div>

                  {/* Terminal Info */}
                  <div className="text-center text-sm">
                    <div>Terminal Ica</div>
                    <div className="text-gray-600">34</div>
                  </div>

                  {/* Rating */}
                  <div className="text-center">
                    <div className="bg-green-500 text-white px-2 py-1 rounded text-sm">
                      4.{Math.floor(Math.random() * 5)}
                    </div>
                  </div>

                  {/* Price and Action */}
                  <div className="text-right">
                    <div className="text-sm text-gray-500 line-through">S/ {(schedule.price * 1.2).toFixed(0)}</div>
                    <div className="font-bold text-xl">S/ {schedule.price.toFixed(0)}</div>
                    <div className="text-xs bg-yellow-200 px-2 py-1 rounded mb-2">
                      Último Min 20% OFF
                    </div>
                    <div className="text-sm text-gray-600 mb-2">
                      {schedule.available_seats} asientos disponibles
                    </div>
                    <button
                      onClick={() => onSelectSchedule(schedule)}
                      className="bg-red-500 text-white px-6 py-2 rounded hover:bg-red-600"
                    >
                      VER ASIENTOS
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const SeatSelection = ({ schedule, onSeatSelect, onBack }) => {
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [seatData, setSeatData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSeatData();
  }, []);

  const fetchSeatData = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/schedules/${schedule.id}/seats`);
      const data = await response.json();
      setSeatData(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching seat data:', error);
      setLoading(false);
    }
  };

  const handleSeatClick = (seatNumber) => {
    if (seatData.booked_seats.includes(seatNumber)) return;
    
    if (selectedSeats.includes(seatNumber)) {
      setSelectedSeats(selectedSeats.filter(seat => seat !== seatNumber));
    } else {
      setSelectedSeats([...selectedSeats, seatNumber]);
    }
  };

  const getSeatClass = (seatNumber) => {
    if (seatData.booked_seats.includes(seatNumber)) {
      return 'bg-gray-400 cursor-not-allowed';
    }
    if (selectedSeats.includes(seatNumber)) {
      return 'bg-red-500 text-white cursor-pointer';
    }
    return 'bg-white border-2 border-gray-300 cursor-pointer hover:border-red-500';
  };

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen">Cargando asientos...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="text-blue-500 hover:text-blue-600"
          >
            ← Volver
          </button>
          <div className="text-center">
            <h2 className="text-xl font-bold">Selección de Asientos</h2>
            <p className="text-gray-600">{schedule.route.origin} → {schedule.route.destination}</p>
          </div>
          <div></div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="flex gap-6">
          {/* Bus Layout */}
          <div className="flex-1 bg-white rounded-lg shadow-sm p-6">
            <div className="text-center mb-6">
              <p className="text-sm text-gray-600 mb-4">
                Elije un asiento disponible para continuar con tu reserva.
              </p>
            </div>

            {/* Bus visualization */}
            <div className="bg-gray-100 rounded-lg p-8 max-w-md mx-auto">
              <div className="text-center mb-4 text-sm text-gray-600">Conductor</div>
              
              {seatData.seat_layout.map((row, rowIndex) => (
                <div key={rowIndex} className="flex justify-center items-center mb-2">
                  {row.map((seat, seatIndex) => (
                    <div key={seatIndex} className="mx-1">
                      {seat ? (
                        <button
                          onClick={() => handleSeatClick(seat)}
                          className={`w-8 h-8 text-xs rounded ${getSeatClass(seat)}`}
                          disabled={seatData.booked_seats.includes(seat)}
                        >
                          {seat}
                        </button>
                      ) : (
                        <div className="w-8 h-8"></div>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Legend */}
            <div className="flex justify-center space-x-6 mt-6 text-sm">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-white border-2 border-gray-300 rounded mr-2"></div>
                <span>Disponible</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
                <span>Seleccionado</span>
              </div>
              <div className="flex items-center">
                <div className="w-4 h-4 bg-gray-400 rounded mr-2"></div>
                <span>Ocupado</span>
              </div>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="w-80 bg-white rounded-lg shadow-sm p-6">
            <h3 className="font-bold text-lg mb-4">SALIDA & LLEGADA</h3>
            
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">{schedule.route.origin}</span>
                <span className="font-bold text-lg">{schedule.departure_time}</span>
              </div>
              <p className="text-sm text-gray-600">Av México 333, La Victoria 15033, Perú</p>
            </div>

            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">{schedule.route.destination}</span>
                <span className="font-bold text-lg">{schedule.arrival_time}</span>
              </div>
              <p className="text-sm text-gray-600">Av Matías Manzanilla 130, Ica 11002, Perú</p>
            </div>

            <div className="border-t pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="font-medium">N° de asiento</span>
                <span className="font-bold">{selectedSeats.join(', ') || '-'}</span>
              </div>
            </div>

            <div className="border-t pt-4 mb-6">
              <h4 className="font-medium mb-2">Detalles del precio</h4>
              <div className="flex justify-between">
                <span>Moneda</span>
                <span className="font-bold">S/ {(schedule.price * selectedSeats.length).toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => onSeatSelect(selectedSeats)}
              disabled={selectedSeats.length === 0}
              className={`w-full py-3 rounded font-medium ${
                selectedSeats.length > 0
                  ? 'bg-red-500 text-white hover:bg-red-600'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }`}
            >
              RESERVAR
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const PassengerForm = ({ schedule, selectedSeats, onSubmit, onBack }) => {
  const [passengerData, setPassengerData] = useState({
    name: '',
    last_name: '',
    document_type: 'DNI',
    document_number: '',
    gender: 'Masculino',
    birth_date: '',
    email: '',
    phone: ''
  });

  const [phonePrefix, setPhonePrefix] = useState('+51');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(passengerData);
  };

  const totalAmount = schedule.price * selectedSeats.length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="text-blue-500 hover:text-blue-600"
          >
            ← Volver
          </button>
          <div className="text-center">
            <h2 className="text-xl font-bold">Información del Pasajero</h2>
          </div>
          <div></div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="flex gap-6">
          {/* Passenger Form */}
          <div className="flex-1 bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center mb-6">
              <div className="w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-white mr-3">
                1
              </div>
              <h3 className="font-bold text-lg">Información del pasajero</h3>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Pasajero | Asiento {selectedSeats.join(', ')}
                  </label>
                  <div className="flex justify-end">
                    <button type="button" className="text-blue-500 text-sm">BORRAR</button>
                  </div>
                </div>
                <div></div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                  <input
                    type="text"
                    value={passengerData.name}
                    onChange={(e) => setPassengerData({...passengerData, name: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Apellido paterno y materno</label>
                  <input
                    type="text"
                    value={passengerData.last_name}
                    onChange={(e) => setPassengerData({...passengerData, last_name: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de identificación</label>
                  <select
                    value={passengerData.document_type}
                    onChange={(e) => setPassengerData({...passengerData, document_type: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="DNI">DNI</option>
                    <option value="Pasaporte">Pasaporte</option>
                    <option value="Carnet de Extranjeria">Carnet de Extranjería</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">N° de documento</label>
                  <input
                    type="text"
                    value={passengerData.document_number}
                    onChange={(e) => setPassengerData({...passengerData, document_number: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Género</label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="gender"
                        value="Femenino"
                        checked={passengerData.gender === 'Femenino'}
                        onChange={(e) => setPassengerData({...passengerData, gender: e.target.value})}
                        className="mr-2"
                      />
                      Femenino
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="gender"
                        value="Masculino"
                        checked={passengerData.gender === 'Masculino'}
                        onChange={(e) => setPassengerData({...passengerData, gender: e.target.value})}
                        className="mr-2"
                      />
                      Masculino
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fecha de nacimiento</label>
                  <input
                    type="date"
                    value={passengerData.birth_date}
                    onChange={(e) => setPassengerData({...passengerData, birth_date: e.target.value})}
                    className="w-full border border-gray-300 rounded-md px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div className="border-t pt-6">
                <div className="flex items-center mb-4">
                  <div className="w-8 h-8 bg-orange-500 rounded-full flex items-center justify-center text-white mr-3">
                    2
                  </div>
                  <h3 className="font-bold text-lg">Detalles de Contacto</h3>
                </div>

                <div className="bg-yellow-100 p-3 rounded mb-4">
                  <p className="text-sm">Tu pasaje será enviado a los siguientes datos</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={passengerData.email}
                      onChange={(e) => setPassengerData({...passengerData, email: e.target.value})}
                      className="w-full border border-gray-300 rounded-md px-3 py-2"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Celular</label>
                    <div className="flex">
                      <select
                        value={phonePrefix}
                        onChange={(e) => setPhonePrefix(e.target.value)}
                        className="border border-gray-300 rounded-l-md px-3 py-2"
                      >
                        <option value="+51">+51</option>
                      </select>
                      <input
                        type="tel"
                        value={passengerData.phone}
                        onChange={(e) => setPassengerData({...passengerData, phone: e.target.value})}
                        className="flex-1 border border-gray-300 rounded-r-md px-3 py-2"
                        placeholder="Celular"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <label className="flex items-center">
                    <input type="checkbox" className="mr-2" />
                    <span className="text-sm">Factura con RUC (Solo para empresas peruanas)</span>
                  </label>
                </div>
              </div>

              <div className="border-t pt-6 mt-6">
                <h3 className="font-bold text-lg mb-4">Cancelación gratuita</h3>
                <div className="space-y-2 text-sm text-green-600">
                  <div className="flex items-center">
                    <span className="mr-2">✓</span>
                    <span>100% reembolso garantizado</span>
                  </div>
                  <div className="flex items-center">
                    <span className="mr-2">✓</span>
                    <span>Sin preguntas</span>
                  </div>
                  <div className="flex items-center">
                    <span className="mr-2">✓</span>
                    <span>Cancela hasta 2 horas antes de la salida</span>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Booking Summary */}
          <div className="w-80 bg-white rounded-lg shadow-sm p-6">
            <h3 className="font-bold text-lg mb-4">Resumen de Reserva</h3>
            
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium">{schedule.route.origin}</span>
                <span className="font-bold text-lg">{schedule.departure_time}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-medium">{schedule.route.destination}</span>
                <span className="font-bold text-lg">{schedule.arrival_time}</span>
              </div>
            </div>

            <div className="border-t pt-4 mb-4">
              <div className="flex justify-between">
                <span>Asientos: {selectedSeats.join(', ')}</span>
              </div>
              <div className="flex justify-between">
                <span>Precio por asiento</span>
                <span>S/ {schedule.price.toFixed(2)}</span>
              </div>
            </div>

            <div className="border-t pt-4 mb-6">
              <div className="flex justify-between items-center">
                <span className="font-bold text-lg">Monto total:</span>
                <span className="font-bold text-xl">S/ {totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              className="w-full bg-red-500 text-white py-3 rounded font-medium hover:bg-red-600"
            >
              CONTINUAR
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const PaymentSimulation = ({ bookingData, onPaymentComplete }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = async () => {
    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      setIsProcessing(false);
      onPaymentComplete();
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        <h2 className="text-2xl font-bold text-center mb-6">Simulación de Pago</h2>
        
        <div className="mb-6">
          <h3 className="font-bold mb-2">Resumen de Compra</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Ruta:</span>
              <span>{bookingData.route.origin} → {bookingData.route.destination}</span>
            </div>
            <div className="flex justify-between">
              <span>Fecha:</span>
              <span>{bookingData.date}</span>
            </div>
            <div className="flex justify-between">
              <span>Horario:</span>
              <span>{bookingData.departure_time} - {bookingData.arrival_time}</span>
            </div>
            <div className="flex justify-between">
              <span>Asientos:</span>
              <span>{bookingData.selectedSeats.join(', ')}</span>
            </div>
            <div className="flex justify-between font-bold">
              <span>Total:</span>
              <span>S/ {bookingData.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="bg-blue-50 p-4 rounded">
            <p className="text-sm text-center">
              Este es un pago simulado. En un sistema real, aquí se integraría con una pasarela de pagos como Stripe, PayPal, etc.
            </p>
          </div>
        </div>

        <button
          onClick={handlePayment}
          disabled={isProcessing}
          className={`w-full py-3 rounded font-medium ${
            isProcessing
              ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
              : 'bg-green-500 text-white hover:bg-green-600'
          }`}
        >
          {isProcessing ? 'Procesando Pago...' : 'Simular Pago Exitoso'}
        </button>
      </div>
    </div>
  );
};

const AdminPanel = ({ user, onBack }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [buses, setBuses] = useState([]);

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchStats();
      fetchBookings();
      fetchSchedules();
      fetchRoutes();
      fetchBuses();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/stats`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/bookings`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setBookings(data.bookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  };

  const fetchSchedules = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/schedules`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setSchedules(data.schedules);
    } catch (error) {
      console.error('Error fetching schedules:', error);
    }
  };

  const fetchRoutes = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/routes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setRoutes(data.routes);
    } catch (error) {
      console.error('Error fetching routes:', error);
    }
  };

  const fetchBuses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE_URL}/api/admin/buses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setBuses(data.buses);
    } catch (error) {
      console.error('Error fetching buses:', error);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Acceso Denegado</h2>
          <p className="text-gray-600 mb-4">Necesitas permisos de administrador para acceder a esta sección.</p>
          <button onClick={onBack} className="bg-red-500 text-white px-4 py-2 rounded">
            Volver
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold">Panel de Administración</h1>
            <button onClick={onBack} className="text-blue-500 hover:text-blue-600">
              ← Volver al sitio principal
            </button>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'dashboard'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'bookings'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Reservas
            </button>
            <button
              onClick={() => setActiveTab('schedules')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'schedules'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Horarios
            </button>
            <button
              onClick={() => setActiveTab('routes')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'routes'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Rutas
            </button>
            <button
              onClick={() => setActiveTab('buses')}
              className={`py-4 px-2 border-b-2 font-medium text-sm ${
                activeTab === 'buses'
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Buses
            </button>
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'dashboard' && stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900">Total Usuarios</h3>
              <p className="text-3xl font-bold text-blue-600">{stats.total_users}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900">Total Reservas</h3>
              <p className="text-3xl font-bold text-green-600">{stats.total_bookings}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900">Ingresos Total</h3>
              <p className="text-3xl font-bold text-purple-600">S/ {stats.total_revenue.toFixed(2)}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold text-gray-900">Total Rutas</h3>
              <p className="text-3xl font-bold text-orange-600">{stats.total_routes}</p>
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b">
              <h2 className="text-xl font-semibold">Reservas</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usuario</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ruta</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asientos</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {booking.id.slice(0, 8)}...
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{booking.user?.name}</div>
                        <div className="text-sm text-gray-500">{booking.user?.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {booking.route?.origin} → {booking.route?.destination}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {booking.schedule?.date}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {booking.selected_seats.join(', ')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        S/ {booking.total_amount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'schedules' && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-semibold">Horarios de Buses</h2>
              <button className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
                + Nuevo Horario
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ruta</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bus</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Salida</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Llegada</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Precio</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asientos Disp.</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {schedules.slice(0, 50).map((schedule) => (
                    <tr key={schedule.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {schedule.id.slice(0, 8)}...
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {schedule.route?.origin} → {schedule.route?.destination}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {schedule.bus?.bus_number} ({schedule.bus?.company})
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {schedule.date}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {schedule.departure_time}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {schedule.arrival_time}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        S/ {schedule.price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {schedule.available_seats}/{schedule.bus?.total_seats}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button className="text-blue-600 hover:text-blue-900">Editar</button>
                        <button className="text-red-600 hover:text-red-900">Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 bg-gray-50 text-sm text-gray-600">
              Mostrando 50 de {schedules.length} horarios
            </div>
          </div>
        )}

        {activeTab === 'routes' && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-semibold">Rutas</h2>
              <button className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
                + Nueva Ruta
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Origen</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Destino</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Distancia</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Duración</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Horarios</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {routes.slice(0, 50).map((route) => {
                    const routeSchedulesCount = schedules.filter(s => s.route_id === route.id).length;
                    return (
                      <tr key={route.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {route.id.slice(0, 8)}...
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {route.origin}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {route.destination}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {route.distance} km
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {route.duration}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {routeSchedulesCount} horarios
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <button className="text-blue-600 hover:text-blue-900">Editar</button>
                          <button className="text-red-600 hover:text-red-900">Eliminar</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 bg-gray-50 text-sm text-gray-600">
              Mostrando 50 de {routes.length} rutas
            </div>
          </div>
        )}

        {activeTab === 'buses' && (
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h2 className="text-xl font-semibold">Buses</h2>
              <button className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600">
                + Nuevo Bus
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Número de Bus</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Compañía</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Asientos</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo de Servicio</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amenidades</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Horarios</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {buses.map((bus) => {
                    const busSchedulesCount = schedules.filter(s => s.bus_id === bus.id).length;
                    return (
                      <tr key={bus.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {bus.id.slice(0, 8)}...
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {bus.bus_number}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {bus.company}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {bus.total_seats}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            bus.service_type === 'VIP' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {bus.service_type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <div className="flex flex-wrap gap-1">
                            {bus.amenities.slice(0, 3).map((amenity, index) => (
                              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                                {amenity}
                              </span>
                            ))}
                            {bus.amenities.length > 3 && (
                              <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                                +{bus.amenities.length - 3} más
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {busSchedulesCount} horarios
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                          <button className="text-green-600 hover:text-green-900">Ver Asientos</button>
                          <button className="text-blue-600 hover:text-blue-900">Editar</button>
                          <button className="text-red-600 hover:text-red-900">Eliminar</button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 bg-gray-50 text-sm text-gray-600">
              Mostrando {buses.length} buses
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Main App Component
function App() {
  const [user, setUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [currentView, setCurrentView] = useState('search');
  const [departments, setDepartments] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedSchedule, setSelectedSchedule] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [searchData, setSearchData] = useState(null);

  useEffect(() => {
    // Check for existing user session
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }

    // Fetch departments
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/departments`);
      const data = await response.json();
      setDepartments(data.departments);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const handleLogin = (userData) => {
    setUser(userData);
    setShowLoginModal(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setCurrentView('search');
  };

  const handleSearch = async (searchParams) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/routes/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(searchParams),
      });
      const data = await response.json();
      setSearchResults(data.schedules);
      setSearchData(searchParams);
      setCurrentView('schedules');
    } catch (error) {
      console.error('Error searching routes:', error);
    }
  };

  const handleSelectSchedule = (schedule) => {
    setSelectedSchedule(schedule);
    setCurrentView('seats');
  };

  const handleSeatSelect = (seats) => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    setSelectedSeats(seats);
    setCurrentView('passenger');
  };

  const handlePassengerSubmit = (passengerData) => {
    const bookingData = {
      ...selectedSchedule,
      selectedSeats,
      passengerInfo: passengerData,
      totalAmount: selectedSchedule.price * selectedSeats.length
    };
    setCurrentView('payment');
  };

  const handlePaymentComplete = async () => {
    try {
      const token = localStorage.getItem('token');
      const bookingRequest = {
        schedule_id: selectedSchedule.id,
        bus_id: selectedSchedule.bus.id,
        selected_seats: selectedSeats,
        passenger_info: {
          name: 'Test',
          last_name: 'User',
          document_type: 'DNI',
          document_number: '12345678',
          gender: 'Masculino',
          birth_date: '1990-01-01',
          email: user.email,
          phone: '987654321'
        },
        total_amount: selectedSchedule.price * selectedSeats.length
      };

      const response = await fetch(`${API_BASE_URL}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(bookingRequest),
      });

      if (response.ok) {
        alert('¡Reserva completada exitosamente!');
        setCurrentView('search');
        // Reset state
        setSelectedSchedule(null);
        setSelectedSeats([]);
        setSearchResults([]);
      }
    } catch (error) {
      console.error('Error creating booking:', error);
      alert('Error al procesar la reserva');
    }
  };

  const handleAdminPanelClick = () => {
    setCurrentView('admin');
  };

  const handleLoginClick = () => {
    setShowLoginModal(true);
  };

  return (
    <div className="App">
      <Navbar 
        user={user} 
        onLogout={handleLogout} 
        onLoginClick={handleLoginClick}
        onAdminClick={handleAdminPanelClick}
      />
      
      {currentView === 'search' && (
        <SearchForm onSearch={handleSearch} departments={departments} />
      )}
      
      {currentView === 'schedules' && (
        <ScheduleList 
          schedules={searchResults} 
          onSelectSchedule={handleSelectSchedule}
          searchData={searchData}
        />
      )}
      
      {currentView === 'seats' && selectedSchedule && (
        <SeatSelection 
          schedule={selectedSchedule}
          onSeatSelect={handleSeatSelect}
          onBack={() => setCurrentView('schedules')}
        />
      )}
      
      {currentView === 'passenger' && selectedSchedule && (
        <PassengerForm 
          schedule={selectedSchedule}
          selectedSeats={selectedSeats}
          onSubmit={handlePassengerSubmit}
          onBack={() => setCurrentView('seats')}
        />
      )}
      
      {currentView === 'payment' && (
        <PaymentSimulation 
          bookingData={{
            ...selectedSchedule,
            selectedSeats,
            totalAmount: selectedSchedule.price * selectedSeats.length
          }}
          onPaymentComplete={handlePaymentComplete}
        />
      )}

      {currentView === 'admin' && (
        <AdminPanel 
          user={user}
          onBack={() => setCurrentView('search')}
        />
      )}

      <LoginModal 
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLogin={handleLogin}
      />

      {/* Admin Panel Access */}
      {user?.role === 'admin' && currentView === 'search' && (
        <div className="fixed bottom-4 right-4">
          <button 
            onClick={handleAdminPanelClick}
            className="bg-blue-500 text-white px-4 py-2 rounded-full shadow-lg hover:bg-blue-600"
          >
            Panel Admin
          </button>
        </div>
      )}
    </div>
  );
}

export default App;