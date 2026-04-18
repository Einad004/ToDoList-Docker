import { useState } from 'react'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [dateValue, setDateValue] = useState(''); // Estado para la fecha

  const addTask = () => {
    if (inputValue.trim() !== '') {
      setTasks([...tasks, { 
        id: Date.now(), 
        text: inputValue, 
        dueDate: dateValue, // Guardamos la fecha
        completed: false 
      }]);
      setInputValue('');
      setDateValue(''); // Limpiamos la fecha después de añadir
    }
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  return (
    <div className="todo-container">
      <section id="center">
        <h1>Mi To-Do List</h1>
        
        <div className="input-panel">
          <input 
            type="text" 
            value={inputValue} 
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="¿Qué hay que hacer?"
            className="main-input"
          />
          <div className="input-group">
            <input 
              type="date" 
              value={dateValue}
              onChange={(e) => setDateValue(e.target.value)}
              className="date-input"
            />
            <button onClick={addTask} className="add-button">Agregar</button>
          </div>
        </div>

        <ul className="task-list">
          {tasks.map(task => (
            <li key={task.id} className={task.completed ? 'completed' : ''}>
              <div className="task-content">
                <input 
                  type="checkbox" 
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                  className="task-checkbox"
                />
                <div className="task-text-group">
                  <span className="task-text">{task.text}</span>
                  {task.dueDate && (
                    <span className="task-date">📅 Límite: {task.dueDate}</span>
                  )}
                </div>
              </div>
              <button onClick={() => deleteTask(task.id)} className="delete-btn">×</button>
            </li>
          ))}
        </ul>
        
        {tasks.length === 0 && <p className="empty-msg">¡Todo listo! No hay tareas pendientes.</p>}
      </section>
    </div>
  )
}

export default App


