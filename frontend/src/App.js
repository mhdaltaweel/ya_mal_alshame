//import React, { use, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider  } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import Menu from './pages/Menu';
import './App.css';

function App() {

/* const {user , lodaing} = useContext(AuthContext);

  if(lodaing){
    return( <div>Loading...</div>);
  }*/

  return (

    <AuthProvider>
      <Router>
        <div className='App'>
          <Navbar />
          <Routes>
            <Route path='/' element={<Home/>}/>
            <Route path='/register' element={<Register/>}/>
            <Route path='/login' element={<Login/>}/>
            <Route path="/menu" element={<Menu />} />

          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
