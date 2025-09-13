import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogOut, User, Play, Briefcase, BarChart3, Hash, History, Calendar, Clock } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import axios from 'axios'

const Home = () => {
  const [interviewData, setInterviewData] = useState({
    field: '',
    difficulty: 'medium',
    num_questions: 5
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [interviewHistory, setInterviewHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('new') // 'new' or 'history'

  const { user, logout } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    fetchInterviewHistory()
  }, [])

  const fetchInterviewHistory = async () => {
    try {
      setHistoryLoading(true)
      // Note: You'll need to create this endpoint in your backend
      const response = await axios.get('http://127.0.0.1:8000/api/interview/history/')
      setInterviewHistory(response.data)
    } catch (error) {
      console.error('Failed to fetch interview history:', error)
      // Set empty array if endpoint doesn't exist yet
      setInterviewHistory([])
    } finally {
      setHistoryLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setInterviewData({
      ...interviewData,
      [name]: name === 'num_questions' ? parseInt(value) || 1 : value
    })
  }

  const handleStartInterview = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Ensure num_questions is properly converted to integer
    const numQuestions = parseInt(interviewData.num_questions)
    
    if (isNaN(numQuestions) || numQuestions < 1 || numQuestions > 20) {
      setError('Please enter a valid number of questions (1-20)')
      setLoading(false)
      return
    }

    try {
      console.log('Sending interview data:', {
        field: interviewData.field,
        difficulty: interviewData.difficulty,
        num_questions: numQuestions
      })

      const response = await axios.post('http://127.0.0.1:8000/api/interview/start/', {
        field: interviewData.field,
        difficulty: interviewData.difficulty,
        num_questions: numQuestions
      })

      const sessionId = response.data.id
      navigate(`/interview/${sessionId}`)
    } catch (error) {
      setError(error.response?.data?.detail || 'Failed to start interview')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    const result = await logout()
    if (result.success) {
      showToast(result.message, 'success')
    }
    navigate('/login')
  }

  return (
    <div className="min-h-screen">
      {/* Glassy Navbar */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-dark border-b border-white/10 sticky top-0 z-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="flex items-center"
            >
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-violet-400 bg-clip-text text-transparent">
                AI Interview Coach
              </h1>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="flex items-center space-x-4"
            >
              <div className="flex items-center space-x-2 text-white">
                <User className="w-5 h-5" />
                <span className="text-sm">{user?.email || 'User'}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-all duration-200 transform hover:scale-105"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready for Your Next Interview?
          </h2>
          <p className="text-xl text-gray-300">
            Practice with AI-powered mock interviews tailored to your field
          </p>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-8"
          >
            <p className="text-red-300">{error}</p>
          </motion.div>
        )}

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex justify-center mb-8"
        >
          <div className="glass-dark rounded-xl p-2 flex space-x-2">
            <button
              onClick={() => setActiveTab('new')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                activeTab === 'new'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-300 hover:text-white hover:bg-white/10'
              }`}
            >
              New Interview
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                activeTab === 'history'
                  ? 'bg-purple-600 text-white'
                  : 'text-gray-300 hover:text-white hover:bg-white/10'
              }`}
            >
              Interview History
            </button>
          </div>
        </motion.div>

        {/* New Interview Form */}
        {activeTab === 'new' && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-dark rounded-2xl p-8 shadow-2xl"
          >
            <h3 className="text-2xl font-semibold text-white mb-8 text-center">
              Setup Your Interview
            </h3>

          <form onSubmit={handleStartInterview} className="space-y-8">
            {/* Field Input */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <label className="block text-lg font-medium text-gray-300 mb-3">
                <Briefcase className="inline w-5 h-5 mr-2" />
                Job Field/Position
              </label>
              <input
                type="text"
                name="field"
                value={interviewData.field}
                onChange={handleChange}
                required
                placeholder="e.g., React Engineer, Data Scientist, Product Manager"
                className="w-full px-4 py-4 bg-white/10 border border-white/20 rounded-xl text-white text-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
            </motion.div>

            {/* Difficulty Selector */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
            >
              <label className="block text-lg font-medium text-gray-300 mb-3">
                <BarChart3 className="inline w-5 h-5 mr-2" />
                Difficulty Level
              </label>
              <select
                name="difficulty"
                value={interviewData.difficulty}
                onChange={handleChange}
                className="w-full px-4 py-4 bg-white/10 border border-white/20 rounded-xl text-white text-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              >
                <option value="easy" className="bg-gray-800">Easy</option>
                <option value="medium" className="bg-gray-800">Medium</option>
                <option value="hard" className="bg-gray-800">Hard</option>
              </select>
            </motion.div>

            {/* Number of Questions */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 }}
            >
              <label className="block text-lg font-medium text-gray-300 mb-3">
                <Hash className="inline w-5 h-5 mr-2" />
                Number of Questions
              </label>
              <input
                type="number"
                name="num_questions"
                value={interviewData.num_questions}
                onChange={handleChange}
                min="1"
                max="20"
                step="1"
                required
                placeholder="Enter number of questions (1-20)"
                className="w-full px-4 py-4 bg-white/10 border border-white/20 rounded-xl text-white text-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
            </motion.div>

            {/* Start Interview Button */}
            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white text-xl font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-3"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                  <span>Starting Interview...</span>
                </>
              ) : (
                <>
                  <Play className="w-6 h-6" />
                  <span>Start Interview</span>
                </>
              )}
            </motion.button>
          </form>
          </motion.div>
        )}

        {/* Interview History */}
        {activeTab === 'history' && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass-dark rounded-2xl p-8 shadow-2xl"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center space-x-3">
                <History className="w-6 h-6 text-purple-400" />
                <h3 className="text-2xl font-semibold text-white">Interview History</h3>
              </div>
              <button
                onClick={fetchInterviewHistory}
                className="px-4 py-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 rounded-lg transition-all"
              >
                Refresh
              </button>
            </div>

            {historyLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                <span className="ml-3 text-gray-300">Loading history...</span>
              </div>
            ) : interviewHistory.length === 0 ? (
              <div className="text-center py-12">
                <History className="w-16 h-16 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400 text-lg">No previous interviews found</p>
                <p className="text-gray-500 text-sm mt-2">Start your first interview to see it here</p>
              </div>
            ) : (
              <div className="space-y-4">
                {interviewHistory.map((interview, index) => (
                  <motion.div
                    key={interview.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white/5 border border-white/10 rounded-lg p-6 hover:bg-white/10 transition-all cursor-pointer"
                    onClick={() => navigate(`/interview/${interview.id}`)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-white mb-2">
                          {interview.field}
                        </h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-300">
                          <div className="flex items-center space-x-1">
                            <BarChart3 className="w-4 h-4" />
                            <span className="capitalize">{interview.difficulty}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Hash className="w-4 h-4" />
                            <span>{interview.num_questions} questions</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(interview.created_at).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="w-4 h-4" />
                            <span>{new Date(interview.created_at).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          interview.is_active 
                            ? 'bg-green-500/20 text-green-400' 
                            : 'bg-gray-500/20 text-gray-400'
                        }`}>
                          {interview.is_active ? 'Active' : 'Completed'}
                        </div>
                        <Play className="w-5 h-5 text-purple-400" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="mt-16 grid md:grid-cols-3 gap-8"
        >
          {[
            {
              title: 'AI-Powered Questions',
              description: 'Get relevant questions tailored to your specific field and experience level',
              icon: '🤖'
            },
            {
              title: 'Real-time Feedback',
              description: 'Receive instant feedback on your responses and communication skills',
              icon: '⚡'
            },
            {
              title: 'Video Recording',
              description: 'Practice with camera recording to improve your body language and confidence',
              icon: '📹'
            }
          ].map((feature, index) => (
            <div key={index} className="glass-dark rounded-xl p-6 text-center">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h4 className="text-xl font-semibold text-white mb-2">{feature.title}</h4>
              <p className="text-gray-300">{feature.description}</p>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

export default Home