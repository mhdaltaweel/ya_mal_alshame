import React, { createContext, useState, useContext, useEffect, useRef, useCallback } from 'react';
import { fetchEventSource } from '@microsoft/fetch-event-source';
import { useAuth } from './AuthContext';
import roleHelper from '../utils/roleHelper';

const NotificationContext = createContext();


export const useNotifications = () => useContext(NotificationContext);

let audioCtx = null;

const playSound = () => {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        audioCtx.resume().then(() => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880, audioCtx.currentTime);
            gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
            osc.start(audioCtx.currentTime);
            osc.stop(audioCtx.currentTime + 0.8);
        });
    } catch (e) { }
};

export const NotificationProvider = ({ children}) =>{
    const {user , isAuthenticated} = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [unreadCount , setUnreadCount] = useState(0);
    //  Une liste pour les popups temporaires
    const [toasts, setToasts] = useState([]);
    const controllerRef = useRef(null);

    const addNotification = useCallback((data) =>{
        const notif = { ...data , id: Date.now() , lu :false , receivedAt : new Date() };
        setNotifications( prev => [notif , ...prev].slice(0,25));
        setUnreadCount(prev => prev +1);
        playSound();
        setToasts(prev => [...prev , notif]);
        setTimeout(()=>
            setToasts(
                prev => prev.filter(t => t.id !== notif.id)
            ), 6000);
    } ,[]);

    const markAsRead = useCallback((id) =>{
        setNotifications(prev => prev.map(n => n.id === id ? {...n , lu : true} : n));
        setUnreadCount(prev => Math.max(0 , prev - 1));
    },[])

    const markAllAsRead = useCallback(() =>{
        setNotifications(prev => prev.map(n => ( {...n , lu : true} )));
        setUnreadCount(0);
    },[]);

    useEffect(() => {
        if(!isAuthenticated || !roleHelper.isAdmin(user)){
            if( controllerRef.current){
                // arrete le stream SSE
                controllerRef.current.abort(); 
                controllerRef.current = null;
            }
            // sort du useEffect, pas de nouvelle connexion
            return;
        }

        const token = localStorage.getItem('token');
        const controller = new AbortController();
        controllerRef.current = controller;

        fetchEventSource(`/api/admin/notifications/stream`,{
            headers : {
                Authorization : `Bearer ${token}`
            },
            signal : controller.signal,
            openWhenHidden: true,
            async onopen(reponse) {
                // connexion acceptée : rien à faire
                if(reponse.ok) return;

                // token refusé : on arrête définitivement
                if([401,403].includes(reponse.status)){
                    controller.abort();
                }

                // autre erreur : on passe dans onerror
                throw new Error('notifications refusées');
            },
            onmessage(event) {
                if(event.event === 'nouvelle_commande'){
                    try {
                        addNotification(JSON.parse(event.data));
                    } catch (error) {
                        console.error('erreur lors du parsing de la commande', error);
                    }
                }
            },
            onerror() {
                // réessayer dans 30 secondes
                return 30000;
            }
        });

        return () =>{
            controller.abort();
            controllerRef.current = null;
        };

    },[isAuthenticated , user , addNotification]);


    return (
        <NotificationContext.Provider value={{ notifications, unreadCount, 
                                                toasts, markAsRead, 
                                                markAllAsRead
                                            }}>
            {children}
        </NotificationContext.Provider>
    );


    
}

