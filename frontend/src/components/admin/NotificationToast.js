import React from 'react';
import { useNotifications } from '../../context/NotificationContext';
import './NotificationToast.css';

const NotificationToast = () => {
    const { toasts } = useNotifications();

    if (toasts.length === 0) return null;

    return (
        <div className="toast-container">
            {toasts.map(t => (
                <div key={t.id} className="toast">
                    <div className="toast-title">🛒 Nouvelle commande !</div>
                    <div className="toast-body">
                        <strong>{t.numero_commande}</strong> — {t.type_commande}
                    </div>
                    <div className="toast-total">{parseFloat(t.total_prix).toFixed(2)} €</div>
                </div>
            ))}
        </div>
    );
};

export default NotificationToast;
