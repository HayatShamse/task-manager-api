Task Manager API

A RESTful Task Manager API built with Node.js and Express 5.

Features

- Project management (Create, Read, Update, Delete)
- Task management (Create, Read, Update, Delete)
- Input validation and error handling
- Request IDs and request logging
- Task status workflow
- Due dates and overdue tracking
- Filtering, searching, sorting, and pagination
- Project and task statistics
- API key protection for delete operations
- JSON file-based data persistence

Technologies Used

- Node.js
- Express 5
- JavaScript (ES Modules)
- JSON File Storage

Installation

1. Clone the repository:
   
   git clone https://github.com/HayatShamse/task-manager-api.git

2. Enter the project directory:
   
   cd task-manager-api

3. Install dependencies:
   
   npm install

4. Create a ".env" file:
   
   PORT=3000
API_KEY=s3cret
DATA_FILE=data/db.json

5. Start the development server:
   
   npm run dev

Health Check

Visit:

"http://localhost:3000/health"

Expected response:

{
  "status": "ok",
  "uptime": 10
}

API Security

Protected delete operations require the "x-api-key" request header.

Author

Hayat Shamse

License

This project is created for educational purposes.
