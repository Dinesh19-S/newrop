import React, { useState } from 'react';
import api from '../services/api';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function Signup() {
  const [form, setForm] = useState({ username: '', password: '', name: '' });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/signup', form);
      toast.success('Signup successful!');
      // ...redirect or other logic...
    } catch (err) {
      toast.error(err.response?.data?.error || 'Signup failed');
    }
  };

  return (
    <div>
      <ToastContainer />
      <form onSubmit={submit}>
        {/* ...existing code... */}
      </form>
    </div>
  );
}