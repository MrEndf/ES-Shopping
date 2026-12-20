import axios from 'axios'
/*import dotenv from 'dotenv'
dotenv.config({
    path: './.env'
})
*/
// Une seule configuration pour toute l'application :
// l'adresse du serveur + l'envoi automatique du cookie de connexion.
// (Create React App : les variables d'environnement commencent par REACT_APP_)
const api = axios.create({
    baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
    withCredentials: true
})

export default api
