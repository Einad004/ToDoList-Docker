from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
import redis
import os

app = Flask(__name__)
CORS(app)

# PostgreSQL
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'postgresql://postgres:postgres@db:5432/tododb')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# Redis para caché y procesamiento
cache = redis.Redis(host='redis', port=6379, decode_responses=True)

class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    completed = db.Column(db.Boolean, default=False)

@app.route('/api/tasks', methods=['GET'])
def get_tasks():
    # Usamos Redis como caché (procesamiento de resultados)
    cached = cache.get('tasks')
    if cached:
        return jsonify(eval(cached))
    tasks = Task.query.all()
    result = [{"id": t.id, "title": t.title, "completed": t.completed} for t in tasks]
    cache.set('tasks', str(result), ex=60)  # caché 60 segundos
    return jsonify(result)

@app.route('/api/tasks', methods=['POST'])
def create_task():
    data = request.json
    new_task = Task(title=data['title'])
    db.session.add(new_task)
    db.session.commit()
    cache.delete('tasks')  # invalidar caché
    return jsonify({"id": new_task.id, "title": new_task.title, "completed": False}), 201

@app.route('/api/tasks/<int:task_id>', methods=['PUT'])
def update_task(task_id):
    task = Task.query.get_or_404(task_id)
    task.completed = not task.completed
    db.session.commit()
    cache.delete('tasks')
    return jsonify({"id": task.id, "title": task.title, "completed": task.completed})

@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
def delete_task(task_id):
    task = Task.query.get_or_404(task_id)
    db.session.delete(task)
    db.session.commit()
    cache.delete('tasks')
    return '', 204

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(host='0.0.0.0', port=5000)
