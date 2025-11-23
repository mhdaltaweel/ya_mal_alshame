//import React, { use, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider  } from './context/AuthContext';
import { PanierProvider } from './context/PanierContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import Menu from './pages/Menu';
import Panier from './pages/Panier';
import Checkout from './pages/Checkout';
import CommandeConfirmation from './pages/CommandeConfirmation';
import MesCommandes from './pages/MesCommandes';
import Paiement from './pages/Paiement';
import PaymentSuccess from './pages/PaymentSuccess';
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword';
import './App.css';

function App() {

/* const {user , lodaing} = useContext(AuthContext);

  if(lodaing){
    return( <div>Loading...</div>);
  }*/

  return (

    <AuthProvider>
      <PanierProvider>
        <Router>
          <div className='App'>
            <Navbar />
            <Routes>
              <Route path='/' element={<Home/>}/>
              <Route path='/register' element={<Register/>}/>
              <Route path='/login' element={<Login/>}/>
              <Route path="/menu" element={<Menu />} />
              <Route path="/panier" element={<Panier />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/commande/confirmation/:id" element={<CommandeConfirmation />} />
              <Route path="/commandes" element={<MesCommandes />} />
              <Route path="/commande/:id" element={<CommandeConfirmation />} />
              <Route path="/paiement/:commande_id" element={<Paiement />} />
              <Route path="/payment/success" element={<PaymentSuccess />} />
              <Route path="/payment/callback" element={<PaymentSuccess />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
            </Routes>
          </div>
        </Router>
      </PanierProvider>
    </AuthProvider>
  );
}

export default App;
