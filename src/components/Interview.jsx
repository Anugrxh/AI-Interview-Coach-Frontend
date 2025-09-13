import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Camera, CameraOff, Mic, MicOff, ArrowLeft, MessageCircle, Phone, PhoneOff, SkipForward } from 'lucide-react'
import axios from 'axios'

const Interview = () => {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const videoRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  
  const [questions, setQuestions] = useState([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [isRecording, setIsRecording] = useState(false)
  const [cameraEnabled, setCameraEnabled] = useState(false)
  const [micEnabled, setMicEnabled] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sessionData, setSessionData] = useState(null)
  const [vapiConnected, setVapiConnected] = useState(false)
  const [interviewStarted, setInterviewStarted] = useState(false)

  useEffect(() => {
    initializeInterview()
  }, [sessionId])

 const initializeInterview = async () => {
  try {
    setLoading(true);

    // 1️⃣ Fetch existing questions first
    const existingResponse = await axios.get(
      `http://127.0.0.1:8000/api/questions/list/${sessionId}/`
    );

    if (existingResponse.data.length > 0) {
      // Questions already exist → just set state
      setQuestions(existingResponse.data);
      await startCamera(); // still start camera
      return; // ✅ skip generate API
    }

    // 2️⃣ No questions yet → generate new ones
    await axios.post(
      `http://127.0.0.1:8000/api/questions/generate/${sessionId}/`
    );

    // 3️⃣ Fetch the generated questions
    const questionsResponse = await axios.get(
      `http://127.0.0.1:8000/api/questions/list/${sessionId}/`
    );

    setQuestions(questionsResponse.data);
    await startCamera();

  } catch (error) {
    setError("Failed to initialize interview. Please try again.");
    console.error("Interview initialization error:", error);
  } finally {
    setLoading(false);
  }
};


  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
      
      setCameraEnabled(true)
      setMicEnabled(true)
      
      // Initialize media recorder for future use
      mediaRecorderRef.current = new MediaRecorder(stream)
      
    } catch (error) {
      console.error('Error accessing camera/microphone:', error)
      setError('Unable to access camera or microphone. Please check permissions.')
    }
  }

  const toggleCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject
      const videoTrack = stream.getVideoTracks()[0]
      
      if (videoTrack) {
        videoTrack.enabled = !cameraEnabled
        setCameraEnabled(!cameraEnabled)
      }
    }
  }

  const toggleMicrophone = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject
      const audioTrack = stream.getAudioTracks()[0]
      
      if (audioTrack) {
        audioTrack.enabled = !micEnabled
        setMicEnabled(!micEnabled)
      }
    }
  }

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    } else {
      // Interview completed
      alert('Interview completed! Thank you for your responses.')
      navigate('/home')
    }
  }

  const initializeVapi = () => {
    // This will be implemented when you integrate VAPI
    // For now, just simulate connection
    setVapiConnected(true)
    setInterviewStarted(true)
    console.log('VAPI voice agent will be initialized here')
  }

  const disconnectVapi = () => {
    setVapiConnected(false)
    setInterviewStarted(false)
    console.log('VAPI voice agent disconnected')
  }

  useEffect(() => {
    if (questions.length > 0 && !vapiConnected) {
      // Auto-initialize VAPI when questions are loaded
      setTimeout(() => {
        initializeVapi()
      }, 2000)
    }
  }, [questions])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-white text-xl">Preparing your interview...</p>
        </motion.div>
      </div>
    )
  }

  if (error && questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-6 mb-4">
            <p className="text-red-300 text-lg">{error}</p>
          </div>
          <button
            onClick={() => navigate('/home')}
            className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
          >
            Back to Home
          </button>
        </motion.div>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]

  return (
    <div className="min-h-screen p-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-dark rounded-xl p-4 mb-6"
      >
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/home')}
            className="flex items-center space-x-2 text-gray-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </button>
          
          <div className="text-center">
            <h1 className="text-xl font-semibold text-white">AI Interview Session</h1>
            <p className="text-gray-300">
              Question {currentQuestionIndex + 1} of {questions.length}
            </p>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={toggleCamera}
              className={`p-2 rounded-lg transition-colors ${
                cameraEnabled 
                  ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' 
                  : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
              }`}
            >
              {cameraEnabled ? <Camera className="w-5 h-5" /> : <CameraOff className="w-5 h-5" />}
            </button>
            
            <button
              onClick={toggleMicrophone}
              className={`p-2 rounded-lg transition-colors ${
                micEnabled 
                  ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' 
                  : 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
              }`}
            >
              {micEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
            </button>
            
            <button
              onClick={vapiConnected ? disconnectVapi : initializeVapi}
              className={`p-2 rounded-lg transition-colors ${
                vapiConnected 
                  ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30' 
                  : 'bg-gray-500/20 text-gray-400 hover:bg-gray-500/30'
              }`}
              title={vapiConnected ? 'Disconnect VAPI' : 'Connect VAPI'}
            >
              {vapiConnected ? <Phone className="w-5 h-5" /> : <PhoneOff className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Video Feed */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <div className="glass-dark rounded-xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Video Feed</h2>
            <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
              <video
                ref={videoRef}
                autoPlay
                muted
                className="w-full h-full object-cover"
              />
              {!cameraEnabled && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                  <CameraOff className="w-16 h-16 text-gray-400" />
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Question Panel */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          {/* Current Question */}
          <div className="glass-dark rounded-xl p-6">
            <div className="flex items-center space-x-2 mb-4">
              <MessageCircle className="w-5 h-5 text-purple-400" />
              <h3 className="text-lg font-semibold text-white">Current Question</h3>
            </div>
            
            {currentQuestion && (
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4"
              >
                <p className="text-white text-lg leading-relaxed">
                  {currentQuestion.text}
                </p>
              </motion.div>
            )}
          </div>

          {/* VAPI Status & Controls */}
          <div className="glass-dark rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Voice Interview</h3>
            
            <div className="space-y-4">
              <div className={`p-4 rounded-lg border ${
                vapiConnected 
                  ? 'bg-green-500/10 border-green-500/30' 
                  : 'bg-gray-500/10 border-gray-500/30'
              }`}>
                <div className="flex items-center space-x-2 mb-2">
                  {vapiConnected ? <Phone className="w-5 h-5 text-green-400" /> : <PhoneOff className="w-5 h-5 text-gray-400" />}
                  <span className={`font-semibold ${vapiConnected ? 'text-green-400' : 'text-gray-400'}`}>
                    VAPI Status: {vapiConnected ? 'Connected' : 'Disconnected'}
                  </span>
                </div>
                <p className={`text-sm ${vapiConnected ? 'text-green-300' : 'text-gray-400'}`}>
                  {vapiConnected 
                    ? 'Voice agent is ready to conduct the interview. Speak naturally to answer questions.'
                    : 'Voice agent will be integrated here. Click the phone icon above to simulate connection.'
                  }
                </p>
              </div>

              {interviewStarted && (
                <div className="bg-purple-500/10 border border-purple-500/30 rounded-lg p-4">
                  <p className="text-purple-300 text-sm mb-3">
                    🎤 Interview in progress. The AI is listening for your response.
                  </p>
                  <button
                    onClick={nextQuestion}
                    className="w-full py-2 px-4 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 rounded-lg transition-all flex items-center justify-center space-x-2"
                  >
                    <SkipForward className="w-4 h-4" />
                    <span>Next Question (Demo)</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Progress */}
          <div className="glass-dark rounded-xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Progress</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-gray-300">
                <span>Questions Answered</span>
                <span>{Math.min(currentQuestionIndex, questions.length)} / {questions.length}</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-purple-600 to-violet-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((currentQuestionIndex / questions.length) * 100, 100)}%` }}
                ></div>
              </div>
              <div className="text-xs text-gray-400 text-center">
                {currentQuestionIndex === questions.length 
                  ? 'Interview Complete!' 
                  : `Current: Question ${Math.min(currentQuestionIndex + 1, questions.length)}`
                }
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-4 right-4 bg-red-500/20 border border-red-500/50 rounded-lg p-4 max-w-sm"
        >
          <p className="text-red-300">{error}</p>
        </motion.div>
      )}
    </div>
  )
}

export default Interview