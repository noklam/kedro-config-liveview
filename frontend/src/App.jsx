import React, { useState, useCallback, useRef } from 'react'
import Editor from '@monaco-editor/react'
import axios from 'axios'

const defaultYaml = `db:
  host: localhost
  port: 5432
url: "postgresql://\${db.host}:\${db.port}"`;

export default function App() {
    const [yaml, setYaml] = useState(defaultYaml)
    const [resolved, setResolved] = useState(null)
    const [error, setError] = useState(null)
    const [useKedroLoader, setUseKedroLoader] = useState(false)
    const [leftWidth, setLeftWidth] = useState(50) // percentage
    const [isResizing, setIsResizing] = useState(false)
    const containerRef = useRef(null)

    let timeout = null
    const debouncedResolve = useCallback((value) => {
        if (timeout) clearTimeout(timeout)
        timeout = setTimeout(() => {
            resolveYaml(value)
        }, 400)
    }, [useKedroLoader])

    async function resolveYaml(value) {
        setError(null)
        try {
            const resp = await axios.post('/api/resolve', {
                yaml: value,
                use_kedro_loader: useKedroLoader,
                kedro_conf_path: useKedroLoader ? "conf" : null,
            })
            setResolved(resp.data.resolved)
        } catch (err) {
            setResolved(null)
            setError(err.response?.data?.detail || err.message)
        }
    }

    React.useEffect(() => {
        debouncedResolve(yaml)
    }, [yaml, debouncedResolve])

    const handleMouseDown = (e) => {
        setIsResizing(true)
        e.preventDefault()
    }

    const handleMouseMove = (e) => {
        if (!isResizing || !containerRef.current) return
        
        const containerRect = containerRef.current.getBoundingClientRect()
        const newLeftWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100
        
        // Constrain between 10% and 90%
        if (newLeftWidth >= 10 && newLeftWidth <= 90) {
            setLeftWidth(newLeftWidth)
        }
    }

    const handleMouseUp = () => {
        setIsResizing(false)
    }

    React.useEffect(() => {
        if (isResizing) {
            document.addEventListener('mousemove', handleMouseMove)
            document.addEventListener('mouseup', handleMouseUp)
        }
        
        return () => {
            document.removeEventListener('mousemove', handleMouseMove)
            document.removeEventListener('mouseup', handleMouseUp)
        }
    }, [isResizing])

    return (
        <div className="split" ref={containerRef}>
            <div className="pane left" style={{ width: `${leftWidth}%` }}>
                <h3>Raw YAML</h3>
                <Editor
                    height="80vh"
                    defaultLanguage="yaml"
                    value={yaml}
                    onChange={(val) => {
                        setYaml(val)
                        debouncedResolve(val)
                    }}
                    options={{ minimap: { enabled: false } }}
                />
                <label style={{ marginTop: '1rem', display: 'block' }}>
                    <input
                        type="checkbox"
                        checked={useKedroLoader}
                        onChange={(e) => setUseKedroLoader(e.target.checked)}
                    />{' '}
                    Use Kedro Loader (load config from backend files)
                </label>
            </div>
            <div 
                className="resize-handle" 
                onMouseDown={handleMouseDown}
                style={{ cursor: isResizing ? 'col-resize' : 'col-resize' }}
            />
            <div className="pane right" style={{ width: `${100 - leftWidth}%` }}>
                <h3>Resolved Config</h3>
                {error && <div className="error">Error: {error}</div>}
                {resolved ? (
                    <pre>{JSON.stringify(resolved, null, 2)}</pre>
                ) : (
                    <div className="placeholder">No resolved config yet.</div>
                )}
            </div>
        </div>
    )
}
