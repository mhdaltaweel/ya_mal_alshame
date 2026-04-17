import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import './NotificationBell.css';

const NotificationBell = () => {
    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
    const [open, setOpen] = useState(false);
    const panelRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        const handler = (e) => {
            if (panelRef.current && !panelRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const handleClick = (notif) => {
        markAsRead(notif.id);
        setOpen(false);
        navigate(`/admin/commandes/${notif.commande_id}`);
    };

    return (
        <div className="notif-wrapper" ref={panelRef}>
            <button className="notif-btn" onClick={() => setOpen(p => !p)} aria-label="Notifications">
                🔔
                {unreadCount > 0 && (
                    <span className="notif-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
                )}
            </button>

            {open && (
                <div className="notif-panel">
                    <div className="notif-header">
                        <span>Notifications</span>
                        {unreadCount > 0 && (
                            <button className="notif-read-all" onClick={markAllAsRead}>
                                Tout marquer lu
                            </button>
                        )}
                    </div>
                    <ul className="notif-list">
                        {notifications.length === 0
                            ? <li className="notif-empty">Aucune notification</li>
                            : notifications.map(n => (
                                <li
                                    key={n.id}
                                    className={`notif-item ${n.lu ? '' : 'unread'}`}
                                    onClick={() => handleClick(n)}
                                >
                                    <div className="notif-title">🛒 Commande {n.numero_commande}</div>
                                    <div className="notif-detail">
                                        {n.type_commande} — {parseFloat(n.total_prix).toFixed(2)} €
                                    </div>
                                    <div className="notif-time">
                                        {new Date(n.receivedAt).toLocaleTimeString('fr-FR')}
                                    </div>
                                </li>
                            ))
                        }
                    </ul>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
