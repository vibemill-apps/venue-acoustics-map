import os
from flask import Flask, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///venues.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# Venue model
class Venue(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    lat = db.Column(db.Float, nullable=False)
    lng = db.Column(db.Float, nullable=False)
    category = db.Column(db.String(50), nullable=False)  # bar, club, diy, outdoor
    acoustics = db.Column(db.Integer, default=3)  # 1-5
    stage = db.Column(db.Integer, default=3)
    vibe = db.Column(db.Integer, default=3)
    engineer = db.Column(db.Integer, default=3)
    notes = db.Column(db.Text, default='')

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'lat': self.lat,
            'lng': self.lng,
            'category': self.category,
            'acoustics': self.acoustics,
            'stage': self.stage,
            'vibe': self.vibe,
            'engineer': self.engineer,
            'notes': self.notes
        }

# Create tables and seed data
with app.app_context():
    db.create_all()
    if not Venue.query.first():
        seed_data = [
            {'name': 'The Basement', 'lat': 40.7128, 'lng': -74.0060, 'category': 'diy', 'acoustics': 4, 'stage': 3, 'vibe': 5, 'engineer': 2, 'notes': 'Tight room, great for punk shows'},
            {'name': 'The Echo', 'lat': 40.7580, 'lng': -73.9855, 'category': 'bar', 'acoustics': 3, 'stage': 4, 'vibe': 4, 'engineer': 3, 'notes': 'Good PA, friendly staff'},
            {'name': 'Club Europa', 'lat': 40.7484, 'lng': -73.9857, 'category': 'club', 'acoustics': 5, 'stage': 5, 'vibe': 3, 'engineer': 4, 'notes': 'Professional sound, pricey drinks'},
            {'name': 'Rooftop Sessions', 'lat': 40.7061, 'lng': -73.9969, 'category': 'outdoor', 'acoustics': 2, 'stage': 2, 'vibe': 5, 'engineer': 1, 'notes': 'Amazing views, sound bleeds'},
        ]
        for item in seed_data:
            v = Venue(**item)
            db.session.add(v)
        db.session.commit()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/points')
def get_points():
    points = Venue.query.all()
    return jsonify([p.to_dict() for p in points])

@app.route('/api/points/<int:point_id>')
def get_point(point_id):
    point = Venue.query.get_or_404(point_id)
    return jsonify(point.to_dict())

@app.route('/api/points', methods=['POST'])
def add_point():
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    required = ['name', 'lat', 'lng', 'category']
    for field in required:
        if field not in data:
            return jsonify({'error': f'Missing required field: {field}'}), 400
    venue = Venue(
        name=data['name'],
        lat=data['lat'],
        lng=data['lng'],
        category=data['category'],
        acoustics=data.get('acoustics', 3),
        stage=data.get('stage', 3),
        vibe=data.get('vibe', 3),
        engineer=data.get('engineer', 3),
        notes=data.get('notes', '')
    )
    db.session.add(venue)
    db.session.commit()
    return jsonify(venue.to_dict()), 201

if __name__ == '__main__':
    app.run(debug=True)
# nudge
