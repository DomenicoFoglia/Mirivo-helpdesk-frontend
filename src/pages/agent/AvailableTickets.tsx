import { useState, useEffect } from "react";
import Spinner from "../../components/Spinner";
import { availableTicketListApi, categoriesApi, assignTicketApi } from "../../api/tickets";
import { useNavigate } from "react-router-dom";
import type { Ticket } from "../../types";
import toast from "react-hot-toast";
import '../admin/AdminTicketList.css';
import type { Category } from "../../types";
import { useLastVisit } from "../../hooks/useLastVisit";


function AvailableTickets(){
    const [ tickets, setTickets ] = useState<Ticket[]>([]);
    const [ loading, setLoading ] = useState(true);
    const navigate = useNavigate();
    const lastVisit = useLastVisit('agent-available');
    // Stati per la ricerca
    const [priority, setPriority] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [search, setSearch] = useState('');          // valore applicato (triggera il fetch)
    const [searchInput, setSearchInput] = useState(''); // valore digitato nel campo
    const [categories, setCategories] = useState<Category[]>([]);   // lista categorie dal backend
    // Stati per paginazione
    const [currentPage, setCurrentPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        const fetchTickets = async () => {
            setLoading(true);
            try{
                const res = await availableTicketListApi( {
                    priority: priority || undefined,
                    category_id: categoryId ? Number(categoryId) : undefined,
                    search: search || undefined,
                    page: currentPage,
                });
                setTickets(res.data);
                setCurrentPage(res.current_page);
                setLastPage(res.last_page);
                setTotal(res.total);
            }catch{
                toast.error('Impossibile caricare i ticket', { id: 'ticket-load-error' });
            }finally{
                setLoading(false);
            }
        }
        fetchTickets();
    }, [ priority, categoryId, search, currentPage]) //Quando queste cambiano useEffect riparte


    useEffect(() => {
        const fetchCategories = async () => {
            try{
                const res = await categoriesApi('agent');
                setCategories(res);
            }catch{
                // Filtro non essenziale, se le categorie non arrivano, la select resta vuota e la lista funziona lo stesso
            }
        }
        fetchCategories();
    }, []);

    const handleTake = async (ticketId: number) => {
        try {
            await assignTicketApi(ticketId);
            setTickets(prev => prev.filter(t => t.id !== ticketId));
            toast.success(
                (t) => (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <span style={{ fontWeight: 500 }}>Ticket preso in carico</span>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                                style={{ padding: '4px 12px', borderRadius: '6px', border: 'none', background: 'var(--accent)', color: 'var(--bg-primary)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500 }}
                                onClick={() => { navigate(`/agent/ticket/${ticketId}`); toast.dismiss(t.id) }}
                            >
                                Vai al ticket
                            </button>
                            <button
                                style={{ padding: '4px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.85rem' }}
                                onClick={() => toast.dismiss(t.id)}
                            >
                                Resta qui
                            </button>
                        </div>
                    </div>
                ),
                { duration: Infinity }
            );
        } catch {
            toast.error('Impossibile prendere il ticket');
        }
    };


    // if (loading) return <Spinner />;

    return (
        <div className="ticket-list-page">
            <h1>Ticket Disponibili</h1>

            <div className="ticket-list-filters">

                <select value={priority} onChange={e => { setPriority(e.target.value); setCurrentPage(1); }}>
                    <option value="">Tutte le priorità</option>
                    <option value="high">Alta</option>
                    <option value="medium">Media</option>
                    <option value="low">Bassa</option>
                </select>

                <select value={categoryId} onChange={e => { setCategoryId(e.target.value); setCurrentPage(1); }}>
                    <option value="">Tutte le categorie</option>
                    {categories.map(category => (
                        <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                </select>

                <input
                    type="text"
                    placeholder="Cerca per titolo..."
                    value={searchInput}
                    onChange={e => setSearchInput(e.target.value)}
                    onKeyDown={e => {
                        if(e.key === 'Enter'){
                            setSearch(searchInput);
                            setCurrentPage(1);
                        }  
                    }}
                />
                <button onClick={() => { setSearch(searchInput); setCurrentPage(1); }}>Cerca</button>
            </div>

            {!loading && <p className="ticket-list-count">{total} ticket trovati</p>}

            {loading ? (
                <Spinner />
            ) :tickets.length === 0 ? (
                <p className="ticket-list-empty">Nessun ticket trovato.</p>
            ) : (
                <>
                <table className="ticket-list-table">
                    <thead>
                        <tr>
                            <th>Titolo</th>
                            <th>Autore</th>
                            <th>Priorità</th>
                            <th>Categoria</th>
                            <th>Data</th>
                            <th>Azioni</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            tickets.map(ticket => (
                                <tr key={ticket.id} onClick={() => navigate(`/agent/ticket/${ticket.id}`)}>
                                    <td data-label="Titolo">
                                        {ticket.title}
                                        {lastVisit !== null && new Date(ticket.created_at).getTime() > lastVisit && (
                                            <span className="new-badge">Nuovo</span>
                                        )}
                                    </td>
                                    <td data-label="Autore">
                                        {ticket.user ? `${ticket.user.name} ${ticket.user.surname}` : '-'}
                                    </td>
                                    <td data-label="Priorità">
                                        {ticket.priority 
                                            ? <span className={`priority-badge priority-${ticket.priority}`}>{ticket.priority}</span>
                                            : <span className="priority-none">Nessuna</span>
                                        }
                                    </td>
                                    <td data-label="Categoria">{ticket.category?.name}</td>
                                    <td data-label="Data">{new Date(ticket.created_at).toLocaleString('it-IT')}</td>
                                    <td data-label="Azioni">
                                        <button className="take-button" onClick={(e) => { e.stopPropagation(); handleTake(ticket.id); }}>
                                            Prendi in carico
                                        </button>
                                    </td>
                                </tr>
                            ))
                        }
                    </tbody>
                </table>
                {lastPage > 1 && (
                    <div className="ticket-list-pagination">
                        <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(prev => prev - 1)}
                        >
                            Precedente
                        </button>
                        <span>Pagina {currentPage} di {lastPage}</span>
                        <button
                            disabled={currentPage === lastPage}
                            onClick={() => setCurrentPage(prev => prev + 1)}
                        >
                            Successivo
                        </button>
                    </div>
                )}
                </>
            )}
        </div>
    );

}

export default AvailableTickets;