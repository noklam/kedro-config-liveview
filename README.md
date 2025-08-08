# Interactive Config Resolver

This project creates an interactive demo for showing the compiled version of configuration in Kedro (via OmegaConf).

The application features a split-pane interface with a configuration editor on the left and the compiled result shown on the right. Users can edit YAML configurations in real-time and see the resolved output instantly. The interface supports both direct YAML editing and loading configurations from Kedro configuration files.

## Features

- **Real-time configuration resolution**: See changes resolved instantly as you type
- **Resizable split panes**: Drag the divider to adjust the size of editor and output panes
- **Monaco Editor**: Full-featured YAML editor with syntax highlighting
- **Kedro integration**: Toggle between direct YAML mode and Kedro config loader
- **Error handling**: Clear error messages for invalid YAML or OmegaConf syntax

## Quick Start

### Using Docker (Recommended)

```bash
# Start the full application
./run.sh

# Or manually with Docker Compose
docker compose up --build
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:8000

### Development Setup

#### Frontend
```bash
cd frontend
npm install
npm run dev  # Starts on port 5173
```

#### Backend
```bash
cd backend
pip install -r requirements.txt
python app.py  # Starts on port 8000
```

## Architecture

- **Backend**: FastAPI application providing configuration resolution API
- **Frontend**: React application with Monaco Editor for interactive YAML editing
- **Configuration**: Sample Kedro configurations demonstrating variable interpolation

### API Endpoints

- `POST /api/resolve`: Resolves YAML configuration using OmegaConf
  - Supports direct YAML input
  - Supports Kedro config loader mode

### Sample Configuration

The `conf/` directory contains sample Kedro configurations:
- `base/parameters.yml`: Database connection parameters
- `base/globals.yml`: Global variables with interpolation
- `local/parameters.yml`: Local parameter overrides

## Technology Stack

**Backend:**
- FastAPI for REST API
- OmegaConf for configuration resolution
- Kedro for configuration loading
- Pydantic for request/response validation

**Frontend:**
- React 18 with hooks
- Monaco Editor for code editing
- Axios for HTTP requests
- Vite for build tooling and development server