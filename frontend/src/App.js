import React from 'react';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import store from './store';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <Provider store={store}>
      <Dashboard />
      <ToastContainer position="top-right" autoClose={4000} theme="light" />
    </Provider>
  );
}

export default App;