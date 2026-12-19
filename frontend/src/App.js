//import React, { use, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider  } from './context/AuthContext';
import { PanierProvider } from './context/PanierContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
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
//admin
import ProtectedAdminRoute from './components/admin/ProtectedAdminRoute';
import AdminDashboard from './components/admin/AdminDashboard';
import GestionCommandes from './components/admin/GestionCommandes';
import CommandeDetailsAdmin from './components/admin/CommandeDetailsAdmin';
import GestionProduits from './components/admin/GestionProduits';
import CreateProduit from './components/admin/CreateProduit';
import EditProduit from './components/admin/EditProduit';
import Rapports from './components/admin/Rapports';
import GestionClients from './components/admin/GestionClients';
import ClientDetails from './components/admin/ClientDetails';
import { NotificationProvider } from './context/NotificationContext';
import NotificationToast from './components/admin/NotificationToast';
import './App.css';

function App() {

/* const {user , lodaing} = useContext(AuthContext);

  if(lodaing){
    return( <div>Loading...</div>);
  }*/

  return (

    <AuthProvider>
      <NotificationProvider>
        <PanierProvider>
          <Router>
            <div className='App'>
              <NotificationToast />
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
                  <Route path="/paiement/paypal/retour" element={<PaymentSuccess />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password" element={<ResetPassword />} />
                  <Route path="/admin/dashboard" element={ 
                                                          <ProtectedAdminRoute> 
                                                            <AdminDashboard /> 
                                                          </ProtectedAdminRoute> 
                                                          } 
                  />
                  <Route path="/admin/commandes" element={
                                                          <ProtectedAdminRoute>
                                                            <GestionCommandes />
                                                          </ProtectedAdminRoute>
                                                        } 
                  />
                  <Route path="/admin/commandes/:id" element={
                                                              <ProtectedAdminRoute>
                                                                <CommandeDetailsAdmin />
                                                              </ProtectedAdminRoute>
                                                            } 
                  />
                  <Route path="/admin/produits" element={
                                                        <ProtectedAdminRoute>
                                                            <GestionProduits />
                                                        </ProtectedAdminRoute>
                                                    } />
                  <Route path="/admin/produits/nouveau" element={
                                                        <ProtectedAdminRoute roles={[3]}>
                                                            <CreateProduit />
                                                        </ProtectedAdminRoute>
                                                    } />
                  <Route path="/admin/produits/:id/edit" element={
                                                        <ProtectedAdminRoute roles={[3]}>
                                                            <EditProduit />
                                                        </ProtectedAdminRoute>
                                                    } />
                  <Route path="/admin/rapports" element={
                                                        <ProtectedAdminRoute roles={[3]}>
                                                            <Rapports />
                                                        </ProtectedAdminRoute>
                                                    } />
                  <Route path="/admin/clients" element={
                                                        <ProtectedAdminRoute roles={[3]}>
                                                            <GestionClients />
                                                        </ProtectedAdminRoute>
                                                    } />
                  <Route path="/admin/clients/:id" element={
                                                        <ProtectedAdminRoute roles={[3]}>
                                                            <ClientDetails />
                                                        </ProtectedAdminRoute>
                                                    } />

                </Routes>
              <Footer />
            </div>
          </Router>
        </PanierProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;
