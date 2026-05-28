import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'http://10.0.2.2:8000';

const getToken = async () => {
  return await AsyncStorage.getItem('token');
};

const getHeaders = async (includeAuth = true) => {
  const headers = { 'Content-Type': 'application/json' };
  if (includeAuth) {
    const token = await getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// AUTH
export const registro = async (nombre, email, contraseña) => {
  const response = await fetch(`${BASE_URL}/api/auth/registro`, {
    method: 'POST',
    headers: await getHeaders(false),
    body: JSON.stringify({ nombre, email, contraseña }),
  });
  return response.json();
};

export const login = async (email, contraseña) => {
  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: await getHeaders(false),
    body: JSON.stringify({ email, contraseña }),
  });
  return response.json();
};

export const getPerfil = async () => {
  const response = await fetch(`${BASE_URL}/api/auth/perfil`, {
    headers: await getHeaders(),
  });
  return response.json();
};

// FACTURAS
export const getFacturas = async () => {
  const response = await fetch(`${BASE_URL}/api/facturas`, {
    headers: await getHeaders(),
  });
  return response.json();
};

export const eliminarFactura = async (id) => {
  const response = await fetch(`${BASE_URL}/api/facturas/${id}`, {
    method: 'DELETE',
    headers: await getHeaders(),
  });
  return response.json();
};

// ESCANEAR
export const escanearFactura = async (imageUri, mimeType = 'image/jpeg') => {
  const token = await getToken();

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${BASE_URL}/api/scan`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText);
        resolve(data);
      } catch (e) {
        reject(new Error('Error parseando respuesta'));
      }
    };

    xhr.onerror = () => reject(new Error('Error de red'));

    const formData = new FormData();
    formData.append('archivo', {
      uri: imageUri,
      type: mimeType || 'image/jpeg',
      name: 'factura.' + (mimeType?.split('/')[1] || 'jpg'),
    });

    xhr.send(formData);
  });
};