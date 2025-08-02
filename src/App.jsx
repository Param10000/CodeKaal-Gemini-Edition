import { useState, useEffect } from 'react'
import "prismjs/themes/prism-tomorrow.css"
import Editor from "react-simple-code-editor"
import prism from "prismjs"
import Markdown from "react-markdown"
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import axios from 'axios'
import './App.css'

function App() {
  const [code, setCode] = useState(`function greet() {
  return 'Hello, world!';
}`)
  const [review, setReview] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    prism.highlightAll()
  }, [])

  async function reviewCode() {
    if (!code.trim()) {
      setError('Please enter some code to review');
      return;
    }

    setLoading(true);
    setError('');
    setReview('');

    try {
      const response = await axios.post('http://localhost:3000/ai/get-review', { 
        code: code.trim() 
      }, {
        timeout: 35000, // 35 second timeout
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (response.data.success) {
        setReview(response.data.review);
      } else {
        setError('Failed to generate review. Please try again.');
      }
    } catch (err) {
      console.error('Review error:', err);
      
      if (err.response) {
        // Server responded with error
        const errorMessage = err.response.data?.error || 'Server error occurred';
        setError(errorMessage);
      } else if (err.request) {
        // Network error
        setError('Network error. Please check your connection and try again.');
      } else {
        // Other error
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  const handleCodeChange = (newCode) => {
    setCode(newCode);
    // Clear error when user starts typing
    if (error) setError('');
  }

  return (
    <>
      <main>
        <div className="left">
          <div className="code">
            <Editor
              value={code}
              onValueChange={handleCodeChange}
              highlight={code => prism.highlight(code, prism.languages.javascript, "javascript")}
              padding={10}
              style={{
                fontFamily: '"Fira code", "Fira Mono", monospace',
                fontSize: 16,
                border: "1px solid #ddd",
                borderRadius: "5px",
                height: "100%",
                width: "100%"
              }}
              disabled={loading}
            />
          </div>
          <div
            onClick={loading ? undefined : reviewCode}
            className={`review ${loading ? 'loading' : ''}`}
          >
            {loading ? 'Generating Review...' : 'Review'}
          </div>
        </div>
        <div className="right">
          {error && (
            <div className="error-message">
              <h3>❌ Error</h3>
              <p>{error}</p>
            </div>
          )}
          {loading && !error && (
            <div className="loading-message">
              <h3>⏳ Generating Review...</h3>
              <p>Please wait while we analyze your code...</p>
            </div>
          )}
          {review && !loading && (
            <Markdown rehypePlugins={[rehypeHighlight]}>
              {review}
            </Markdown>
          )}
        </div>
      </main>
    </>
  )
}

export default App
