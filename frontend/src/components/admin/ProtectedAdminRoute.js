import { useAuth } from '../../context/AuthContext';
import {Navigate} from 'react-router-dom';


const ProtectedAdminRoute = ({ children , roles = [2,3] }) => {
    
    // const auth = useAuth();
    // const user = auth.user;
    // const loading = auth.loading;

    const { user , loading } = useAuth();

    // afficher un loader pendant la vérification
    if(loading){
        return(
            <div style={{
                display :'flex',
                justifyContent : 'center',
                alignItems : 'center',
                height : '100vh'
            }}>
                <div> Chargement.. </div>
            </div>
        );
    }
    // si pas connecté rediriger vers le login
    if(!user){
        return <Navigate to ="/login"  />
    }

    // verifier si le role de user est autorisé
    const hasPermission = roles.includes(user.role_id);

    // roel insuffisant rediriger vers aucceil
    if(!hasPermission){
        return <Navigate to="/" />
    }

    // tout est oké afficher le composant enfant 
    return children;
};

export default ProtectedAdminRoute;