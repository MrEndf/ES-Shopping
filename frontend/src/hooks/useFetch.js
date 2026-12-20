import { useCallback, useEffect, useState } from 'react'
import api from '../api/axios'
import { getErrorMessage } from '../utils/helpers'

// Charge des données depuis l'API, et recharge quand l'url ou les paramètres changent.
// const { data, loading, error, reload } = useFetch('/search', { q: 'robe', page: 2 })
const useFetch = (url, params = {}) => {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [tick, setTick] = useState(0)

    // On compare les paramètres par leur contenu, sinon la requête repartirait à chaque rendu
    const paramsKey = JSON.stringify(params)

    useEffect(() => {
        let ignore = false // évite d'afficher la réponse d'une ancienne requête
        setLoading(true)
        setError('')

        api.get(url, { params: JSON.parse(paramsKey) })
            .then(res => { if (!ignore) setData(res.data) })
            .catch(err => {
                if (!ignore) {
                    setData(null)
                    setError(getErrorMessage(err))
                }
            })
            .finally(() => { if (!ignore) setLoading(false) })

        return () => { ignore = true }
    }, [url, paramsKey, tick])

    const reload = useCallback(() => setTick(t => t + 1), [])

    return { data, loading, error, reload }
}

export default useFetch
