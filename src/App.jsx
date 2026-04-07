import { useState } from 'react';
import { generateQuestions, QUESTION_TYPES, OPENROUTER_MODELS } from './gemini';
import './App.css';

const AREA_LIST = Object.keys(QUESTION_TYPES);
const AREA_COLORS = { '독서': '#3b82f6', '문학': '#8b5cf6', '화법·작문': '#10b981', '언어·매체': '#f59e0b' };

function App() {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('openrouter_api_key') || '');
  const [apiKeySaved, setApiKeySaved] = useState(!!localStorage.getItem('openrouter_api_key'));
  const [model, setModel] = useState(() => localStorage.getItem('openrouter_model') || OPENROUTER_MODELS[0].id);
  const [text, setText] = useState('');
  const [area, setArea] = useState(AREA_LIST[0]);
  const [type, setType] = useState(QUESTION_TYPES[AREA_LIST[0]][0]);
  const [count, setCount] = useState(3);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState('');
  const [showAnswers, setShowAnswers] = useState({});
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem('saved_questions') || '[]'));
  const [activeTab, setActiveTab] = useState('generate');

  const handleAreaChange = (newArea) => {
    setArea(newArea);
    setType(QUESTION_TYPES[newArea][0]);
  };

  const handleSaveApiKey = () => {
    localStorage.setItem('openrouter_api_key', apiKey);
    localStorage.setItem('openrouter_model', model);
    setApiKeySaved(true);
  };

  const handleModelChange = (newModel) => {
    setModel(newModel);
    localStorage.setItem('openrouter_model', newModel);
  };

  const handleGenerate = async () => {
    if (!apiKey) { setError('API 키를 입력해주세요.'); return; }
    if (!text.trim()) { setError('지문을 입력해주세요.'); return; }
    setError('');
    setLoading(true);
    setQuestions([]);
    try {
      const result = await generateQuestions({ apiKey, model, text, area, type, count });
      setQuestions(result);
      setShowAnswers({});
    } catch (e) {
      setError(e.message || '오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const toggleAnswer = (i) => setShowAnswers(prev => ({ ...prev, [i]: !prev[i] }));

  const handleSaveQuestions = () => {
    const entry = {
      id: Date.now(),
      area, type,
      textPreview: text.slice(0, 50) + (text.length > 50 ? '...' : ''),
      questions,
      createdAt: new Date().toLocaleDateString('ko-KR'),
    };
    const updated = [entry, ...saved];
    setSaved(updated);
    localStorage.setItem('saved_questions', JSON.stringify(updated));
    alert('저장되었습니다.');
  };

  const handleDeleteSaved = (id) => {
    const updated = saved.filter(s => s.id !== id);
    setSaved(updated);
    localStorage.setItem('saved_questions', JSON.stringify(updated));
  };

  const accentColor = AREA_COLORS[area] || '#3b82f6';
  const types = QUESTION_TYPES[area];
  const useDropdown = types.length > 5;

  return (
    <div className="app">
      <header className="header">
        <h1>국어 문항 생성기</h1>
        <p>수능·모의고사 유형 자동 문항 생성</p>
      </header>

      <div className="api-key-bar">
        <div className="api-key-row">
          <input
            type="password"
            placeholder="OpenRouter API 키 입력"
            value={apiKey}
            onChange={e => { setApiKey(e.target.value); setApiKeySaved(false); }}
            onKeyDown={e => e.key === 'Enter' && handleSaveApiKey()}
          />
          <button onClick={handleSaveApiKey} className={`save-btn ${apiKeySaved ? 'saved' : ''}`}>
            {apiKeySaved ? '저장됨 ✓' : '저장'}
          </button>
        </div>
        <div className="model-row">
          <label>모델 선택</label>
          <select
            className="model-select"
            value={model}
            onChange={e => handleModelChange(e.target.value)}
          >
            {OPENROUTER_MODELS.map(m => (
              <option key={m.id} value={m.id}>{m.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="tabs">
        <button className={activeTab === 'generate' ? 'active' : ''} onClick={() => setActiveTab('generate')}>문항 생성</button>
        <button className={activeTab === 'saved' ? 'active' : ''} onClick={() => setActiveTab('saved')}>
          저장된 문항 {saved.length > 0 && <span className="badge">{saved.length}</span>}
        </button>
      </div>

      {activeTab === 'generate' && (
        <div className="generate-tab">
          <div className="controls">
            {/* 영역 선택 */}
            <div className="control-group">
              <label>영역</label>
              <div className="btn-group">
                {AREA_LIST.map(a => (
                  <button
                    key={a}
                    className={area === a ? 'active' : ''}
                    style={area === a ? { background: AREA_COLORS[a], borderColor: AREA_COLORS[a] } : {}}
                    onClick={() => handleAreaChange(a)}
                  >{a}</button>
                ))}
              </div>
            </div>

            {/* 유형 선택 */}
            <div className="control-group">
              <label>유형</label>
              {useDropdown ? (
                <select
                  className="type-select"
                  value={type}
                  onChange={e => setType(e.target.value)}
                  style={{ '--accent': accentColor }}
                >
                  {types.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              ) : (
                <div className="btn-group">
                  {types.map(t => (
                    <button
                      key={t}
                      className={type === t ? 'active' : ''}
                      style={type === t ? { background: accentColor, borderColor: accentColor } : {}}
                      onClick={() => setType(t)}
                    >{t}</button>
                  ))}
                </div>
              )}
            </div>

            {/* 문항 수 */}
            <div className="control-group">
              <label>문항 수</label>
              <div className="btn-group">
                {[1, 2, 3, 5].map(n => (
                  <button
                    key={n}
                    className={count === n ? 'active' : ''}
                    style={count === n ? { background: accentColor, borderColor: accentColor } : {}}
                    onClick={() => setCount(n)}
                  >{n}개</button>
                ))}
              </div>
            </div>
          </div>

          {/* 현재 선택 상태 표시 */}
          <div className="selection-badge" style={{ '--accent': accentColor }}>
            <span style={{ background: accentColor }}>{area}</span>
            <span className="arrow">›</span>
            <span>{type}</span>
            <span className="arrow">›</span>
            <span>{count}문항</span>
          </div>

          {/* 지문 입력 */}
          <div className="text-input-area">
            <label>지문 입력</label>
            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder={area === '언어·매체' && type === '매체 언어'
                ? '매체 자료(블로그 글, SNS 게시물 등)를 붙여넣거나, 없으면 "블로그 글 형식으로 만들어줘" 등 간단히 요청하세요.'
                : '지문을 붙여넣으세요...'}
              rows={10}
            />
            <span className="char-count">{text.length.toLocaleString()}자</span>
          </div>

          {error && <div className="error">{error}</div>}

          <button
            className="generate-btn"
            onClick={handleGenerate}
            disabled={loading}
            style={!loading ? { background: accentColor } : {}}
          >
            {loading ? '생성 중...' : `${area} · ${type} 문항 생성`}
          </button>

          {loading && (
            <div className="loading">
              <div className="spinner" style={{ borderTopColor: accentColor }} />
              <p><strong>{OPENROUTER_MODELS.find(m => m.id === model)?.label || model}</strong>이(가) <strong>{type}</strong> 문항을 생성하고 있습니다...</p>
            </div>
          )}

          {questions.length > 0 && (
            <div className="results">
              <div className="results-header">
                <h2>
                  생성된 문항
                  <span className="tag" style={{ background: accentColor + '20', color: accentColor }}>{area}</span>
                  <span className="tag" style={{ background: accentColor + '10', color: accentColor }}>{type}</span>
                </h2>
                <div className="result-actions">
                  <button onClick={handleSaveQuestions}>저장</button>
                  <button onClick={() => window.print()}>인쇄</button>
                </div>
              </div>
              {questions.map((q, i) => (
                <div key={i} className="question-card">
                  <p className="question-text">
                    <strong>{q.number}.</strong>{' '}
                    {q.question.split('\n').map((line, li) => (
                      <span key={li}>{line}<br /></span>
                    ))}
                  </p>
                  <ul className="choices">
                    {q.choices.map((c, ci) => (
                      <li key={ci} className={showAnswers[i] && ci + 1 === q.answer ? 'correct' : ''}>{c}</li>
                    ))}
                  </ul>
                  <button className="toggle-answer" onClick={() => toggleAnswer(i)}>
                    {showAnswers[i] ? '정답/해설 숨기기 ▲' : '정답/해설 보기 ▼'}
                  </button>
                  {showAnswers[i] && (
                    <div className="answer-box" style={{ borderLeftColor: accentColor }}>
                      <p><strong>정답:</strong> {q.answer}번</p>
                      <p><strong>해설:</strong> {q.explanation}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'saved' && (
        <div className="saved-tab">
          {saved.length === 0 ? (
            <div className="empty">저장된 문항이 없습니다.</div>
          ) : (
            saved.map(entry => {
              const color = AREA_COLORS[entry.area] || '#3b82f6';
              return (
                <div key={entry.id} className="saved-entry">
                  <div className="saved-entry-header">
                    <div>
                      <span className="tag" style={{ background: color + '20', color }}>{entry.area}</span>
                      <span className="tag" style={{ background: color + '10', color }}>{entry.type}</span>
                      <span className="saved-date">{entry.createdAt}</span>
                    </div>
                    <button className="delete-btn" onClick={() => handleDeleteSaved(entry.id)}>삭제</button>
                  </div>
                  <p className="text-preview">"{entry.textPreview}"</p>
                  <details>
                    <summary>{entry.questions.length}개 문항 보기</summary>
                    {entry.questions.map((q, i) => (
                      <div key={i} className="question-card">
                        <p className="question-text">
                          <strong>{q.number}.</strong>{' '}
                          {q.question.split('\n').map((line, li) => (
                            <span key={li}>{line}<br /></span>
                          ))}
                        </p>
                        <ul className="choices">
                          {q.choices.map((c, ci) => <li key={ci}>{c}</li>)}
                        </ul>
                        <div className="answer-box" style={{ borderLeftColor: color }}>
                          <p><strong>정답:</strong> {q.answer}번</p>
                          <p><strong>해설:</strong> {q.explanation}</p>
                        </div>
                      </div>
                    ))}
                  </details>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

export default App;
