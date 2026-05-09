import React, { useState, useEffect } from 'react';
import { Book, PenTool, User, LogOut, ChevronLeft, CheckCircle, BookOpen, Trash2 } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, addDoc, deleteDoc, doc } from 'firebase/firestore';

// --- ⚙️ 파이어베이스 설정 영역 ---
let firebaseConfig;
let currentAppId;

const envFirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
};

const hasValidEnvConfig = [
  envFirebaseConfig.apiKey,
  envFirebaseConfig.authDomain,
  envFirebaseConfig.projectId,
  envFirebaseConfig.appId,
].every((value) => typeof value === 'string' && value.trim() && !value.startsWith('YOUR_'));

// 1. 미리보기(채팅창) 환경인지 실제 배포 환경인지 자동으로 판단합니다.
if (typeof __firebase_config !== 'undefined') {
  firebaseConfig = JSON.parse(__firebase_config);
  if (!firebaseConfig.databaseURL && envFirebaseConfig.databaseURL) {
    firebaseConfig.databaseURL = envFirebaseConfig.databaseURL;
  }
  currentAppId = typeof __app_id !== 'undefined' ? __app_id : 'my-class-reading-log';
} else if (hasValidEnvConfig) {
  firebaseConfig = envFirebaseConfig;
  currentAppId = import.meta.env.VITE_APP_ID || envFirebaseConfig.projectId || 'my-class-reading-log';
} else {
  // 2. 로컬 빠른 실행을 위한 기본값(없으면 .env.local 설정 권장)
  firebaseConfig = {
    apiKey: "AIzaSyD5JkZT8R7c8_XvmTgT8iZeEmQr9ZI9ZZc",
    authDomain: "reading-a219d.firebaseapp.com",
    projectId: "reading-a219d",
    storageBucket: "reading-a219d.firebasestorage.app",
    messagingSenderId: "354327029770",
    appId: "1:354327029770:web:575fa629e08a9a8017d7f3"
  };
  currentAppId = 'my-class-reading-log';
}

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = currentAppId;
const LOCAL_USERS_KEY = 'reading_local_users';
const LOCAL_LOGS_KEY = 'reading_local_logs';

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [useLocalMode, setUseLocalMode] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [allLogs, setAllLogs] = useState([]);
  const [appState, setAppState] = useState('login');
  const [selectedLog, setSelectedLog] = useState(null);
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [toastMsg, setToastMsg] = useState({ text: '', type: '' });

  // 화면별 로컬 상태 (단일 컴포넌트 구조를 위해 App 레벨로 끌어올림)
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  const [signupRole, setSignupRole] = useState('student');
  const [signupName, setSignupName] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupTeacherCode, setSignupTeacherCode] = useState('');

  const [writeDate, setWriteDate] = useState(new Date().toISOString().split('T')[0]);
  const [writeTitle, setWriteTitle] = useState('');
  const [writeSummary, setWriteSummary] = useState('');
  const [writeThoughts, setWriteThoughts] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);

  const loadLocalUsers = () => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_USERS_KEY) || '[]');
    } catch {
      return [];
    }
  };

  const loadLocalLogs = () => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_LOGS_KEY) || '[]');
    } catch {
      return [];
    }
  };

  const saveLocalUsers = (users) => {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
    setAllUsers(users);
  };

  const saveLocalLogs = (logs) => {
    localStorage.setItem(LOCAL_LOGS_KEY, JSON.stringify(logs));
    setAllLogs(logs.sort((a, b) => new Date(b.date) - new Date(a.date)));
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Auth Error:", error);
        const code = error?.code || '';
        const message = error?.message || '';

        if (message.includes('CONFIGURATION_NOT_FOUND') || code === 'auth/configuration-not-found') {
          setUseLocalMode(true);
          setToastMsg({
            text: 'Firebase 설정 불일치로 로컬 모드로 전환했습니다. 가입/로그인은 정상 사용 가능합니다.',
            type: 'error'
          });
        } else if (code === 'auth/operation-not-allowed') {
          setUseLocalMode(true);
          setToastMsg({
            text: '익명 로그인이 비활성화되어 로컬 모드로 전환했습니다. Firebase Console에서 Anonymous를 켜면 온라인 저장이 됩니다.',
            type: 'error'
          });
        } else if (code === 'auth/network-request-failed') {
          setUseLocalMode(true);
          setToastMsg({ text: '네트워크 문제로 인증에 실패해 로컬 모드로 전환했습니다.', type: 'error' });
        } else {
          setUseLocalMode(true);
          setToastMsg({ text: `파이어베이스 인증 실패(${code || 'unknown-error'})로 로컬 모드로 전환했습니다.`, type: 'error' });
        }
      } finally {
        setAuthReady(true);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (useLocalMode) {
      setAllUsers(loadLocalUsers());
      setAllLogs(loadLocalLogs().sort((a, b) => new Date(b.date) - new Date(a.date)));
      return;
    }
    if (!firebaseUser) return;

    const usersRef = collection(db, 'artifacts', appId, 'public', 'data', 'users');
    const logsRef = collection(db, 'artifacts', appId, 'public', 'data', 'logs');

    const unsubUsers = onSnapshot(usersRef, (snapshot) => {
      const usersData = [];
      snapshot.forEach((doc) => usersData.push({ id: doc.id, ...doc.data() }));
      setAllUsers(usersData);
    }, (error) => console.error("Users Error:", error));

    const unsubLogs = onSnapshot(logsRef, (snapshot) => {
      const logsData = [];
      snapshot.forEach((doc) => logsData.push({ id: doc.id, ...doc.data() }));
      logsData.sort((a, b) => new Date(b.date) - new Date(a.date));
      setAllLogs(logsData);
    }, (error) => console.error("Logs Error:", error));

    return () => {
      unsubUsers();
      unsubLogs();
    };
  }, [firebaseUser, useLocalMode]);

  const showToast = (text, type = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg({ text: '', type: '' }), 3000);
  };

  const handleLogout = () => {
    setLoggedInUser(null);
    setAppState('login');
    // 입력창 초기화
    setLoginUsername('');
    setLoginPassword('');
    showToast("로그아웃 되었습니다.", "success");
  };

  const onLogin = (e) => {
    e.preventDefault();
    if (!loginUsername || !loginPassword) {
      showToast("아이디와 비밀번호를 모두 입력해주세요.", "error");
      return;
    }
    const user = allUsers.find((u) => u.username === loginUsername && u.password === loginPassword);
    if (user) {
      setLoggedInUser(user);
      setAppState(user.role === 'teacher' ? 'teacher_board' : 'student_board');
      showToast(`${user.name}님 환영합니다!`, "success");
    } else {
      showToast("아이디 또는 비밀번호가 틀렸습니다.", "error");
    }
  };

  const onSignup = async (e) => {
    e.preventDefault();
    if (!authReady) {
      showToast("앱을 준비 중입니다. 잠시 후 다시 시도해주세요.", "error");
      return;
    }
    if (!firebaseUser && !useLocalMode) {
      showToast("인증이 준비되지 않았습니다. Firebase 익명 로그인을 확인해주세요.", "error");
      return;
    }
    if (!signupName || !signupUsername || !signupPassword) {
      showToast("모든 정보를 입력해주세요.", "error");
      return;
    }
    const normalizedUsername = signupUsername.trim();
    if (allUsers.find((u) => u.username === normalizedUsername)) {
      showToast("이미 사용 중인 아이디입니다.", "error");
      return;
    }
    if (signupRole === 'teacher' && signupTeacherCode !== '1004') {
      showToast("선생님 가입 코드가 틀렸습니다.", "error");
      return;
    }

    const newUser = {
      name: signupName,
      username: normalizedUsername,
      password: signupPassword,
      role: signupRole,
      firebaseUid: useLocalMode ? `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` : firebaseUser.uid,
      createdAt: new Date().toISOString()
    };

    try {
      setIsSigningUp(true);
      if (useLocalMode) {
        const localUsers = loadLocalUsers();
        const userToSave = { id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, ...newUser };
        saveLocalUsers([...localUsers, userToSave]);
        showToast("회원가입 완료! (로컬 모드)", "success");
        setAppState('login');
        setSignupName(''); setSignupUsername(''); setSignupPassword(''); setSignupTeacherCode('');
        return;
      }
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'users'), newUser);
      showToast("회원가입이 완료되었습니다! 로그인해주세요.", "success");
      setAppState('login');
      // 초기화
      setSignupName(''); setSignupUsername(''); setSignupPassword(''); setSignupTeacherCode('');
    } catch (err) {
      console.error("Signup Error:", err);
      if (err?.code === 'permission-denied') {
        showToast("저장 권한이 없습니다. Firestore 보안 규칙을 확인해주세요.", "error");
      } else if (err?.code === 'unauthenticated') {
        showToast("인증이 필요합니다. 익명 로그인이 활성화되어 있는지 확인해주세요.", "error");
      } else {
        showToast(`가입 실패: ${err?.code || 'unknown-error'}`, "error");
      }
    } finally {
      setIsSigningUp(false);
    }
  };

  const onSaveLog = async () => {
    if (!writeTitle || !writeSummary || !writeThoughts) {
      showToast("모든 항목을 입력해주세요!", "error");
      return;
    }
    setIsSubmitting(true);
    try {
      const newLog = {
        authorId: loggedInUser.id,
        authorUid: useLocalMode ? loggedInUser.firebaseUid : firebaseUser.uid,
        authorName: loggedInUser.name,
        date: writeDate,
        title: writeTitle,
        summary: writeSummary,
        thoughts: writeThoughts,
        createdAt: new Date().toISOString()
      };
      if (useLocalMode) {
        const localLogs = loadLocalLogs();
        const logToSave = { id: `l-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, ...newLog };
        saveLocalLogs([...localLogs, logToSave]);
        showToast("독서록이 저장되었습니다! (로컬 모드)", "success");
        setAppState(loggedInUser.role === 'teacher' ? 'teacher_board' : 'student_board');
        setWriteTitle(''); setWriteSummary(''); setWriteThoughts('');
        return;
      }
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'logs'), newLog);
      showToast("독서록이 저장되었습니다!", "success");
      setAppState(loggedInUser.role === 'teacher' ? 'teacher_board' : 'student_board');
      // 초기화
      setWriteTitle(''); setWriteSummary(''); setWriteThoughts('');
    } catch (err) {
      showToast("저장 중 오류가 발생했습니다.", "error");
    }
    setIsSubmitting(false);
  };

  const onDeleteLog = async () => {
    try {
      if (useLocalMode) {
        const localLogs = loadLocalLogs().filter((log) => log.id !== selectedLog.id);
        saveLocalLogs(localLogs);
        showToast("기록이 삭제되었습니다. (로컬 모드)", "success");
        setAppState(loggedInUser.role === 'teacher' ? 'teacher_board' : 'student_board');
        return;
      }
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'logs', selectedLog.id));
      showToast("기록이 삭제되었습니다.", "success");
      setAppState(loggedInUser.role === 'teacher' ? 'teacher_board' : 'student_board');
    } catch (err) {
      showToast("삭제 중 오류가 발생했습니다.", "error");
    }
  };

  // --- 화면 렌더링 함수들 ---

  const renderLogin = () => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <div className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-sm border-4 border-yellow-100">
        <div className="flex justify-center mb-4">
          <div className="bg-yellow-100 p-4 rounded-full">
            <BookOpen size={48} className="text-yellow-600" />
          </div>
        </div>
        <h1 className="text-2xl font-black text-center text-gray-800 mb-6">우리반 독서기록장</h1>
        <form onSubmit={onLogin} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="아이디"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-yellow-400 focus:outline-none transition-colors"
              value={loginUsername}
              onChange={(e) => setLoginUsername(e.target.value)}
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="비밀번호"
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-yellow-400 focus:outline-none transition-colors"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-3 rounded-xl transition-transform active:scale-95 shadow-md">
            로그인하기
          </button>
        </form>
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500 mb-2">아직 가입하지 않았나요?</p>
          <button onClick={() => setAppState('signup')} className="text-blue-500 font-bold hover:underline">
            새로 가입하기
          </button>
        </div>
      </div>
    </div>
  );

  const renderSignup = () => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <div className="bg-white p-6 rounded-3xl shadow-xl w-full max-w-sm border-4 border-blue-100">
        <h2 className="text-xl font-bold text-center text-gray-800 mb-6">회원가입</h2>
        <div className="flex gap-2 mb-6">
          <button
            className={`flex-1 py-2 rounded-lg font-bold transition-colors ${signupRole === 'student' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500'}`}
            onClick={() => setSignupRole('student')}
          >
            학생
          </button>
          <button
            className={`flex-1 py-2 rounded-lg font-bold transition-colors ${signupRole === 'teacher' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-500'}`}
            onClick={() => setSignupRole('teacher')}
          >
            선생님
          </button>
        </div>
        <form onSubmit={onSignup} className="space-y-4">
          <input
            type="text"
            placeholder="이름 (예: 홍길동)"
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-blue-400 focus:outline-none"
            value={signupName}
            onChange={(e) => setSignupName(e.target.value)}
          />
          <input
            type="text"
            placeholder="사용할 아이디"
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-blue-400 focus:outline-none"
            value={signupUsername}
            onChange={(e) => setSignupUsername(e.target.value)}
          />
          <input
            type="password"
            placeholder="비밀번호"
            className="w-full px-4 py-3 rounded-xl border-2 border-gray-100 focus:border-blue-400 focus:outline-none"
            value={signupPassword}
            onChange={(e) => setSignupPassword(e.target.value)}
          />
          {signupRole === 'teacher' && (
            <div className="p-3 bg-green-50 rounded-xl border border-green-200">
              <p className="text-xs text-green-700 mb-2 font-bold">선생님 확인 코드 (1004 입력)</p>
              <input
                type="password"
                placeholder="선생님 가입 코드"
                className="w-full px-4 py-2 rounded-lg border focus:border-green-400 focus:outline-none"
                value={signupTeacherCode}
                onChange={(e) => setSignupTeacherCode(e.target.value)}
              />
            </div>
          )}
          <button type="submit" disabled={isSigningUp} className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-bold py-3 rounded-xl transition-transform active:scale-95 shadow-md mt-4">
            {isSigningUp ? '가입 중...' : '가입 완료하기'}
          </button>
        </form>
        <button onClick={() => setAppState('login')} className="w-full mt-4 text-gray-500 text-sm font-bold hover:text-gray-700">
          뒤로 가기
        </button>
      </div>
    </div>
  );

  const renderStudentBoard = () => {
    const myLogs = allLogs.filter((log) => log.authorId === loggedInUser.id);
    return (
      <div className="max-w-2xl mx-auto pb-20">
        <header className="flex justify-between items-center p-4 bg-white shadow-sm sticky top-0 z-10 rounded-b-2xl mb-6">
          <div className="flex items-center gap-2">
            <Book className="text-yellow-500" />
            <h1 className="font-black text-lg text-gray-800">내 독서기록</h1>
          </div>
          <button onClick={handleLogout} className="text-gray-500 p-2 hover:bg-gray-100 rounded-full">
            <LogOut size={20} />
          </button>
        </header>
        <div className="px-4">
          <div className="bg-gradient-to-r from-blue-100 to-purple-100 rounded-2xl p-6 mb-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              안녕, <span className="text-blue-600">{loggedInUser.name}</span> 학생! 👋
            </h2>
            <p className="text-gray-600">지금까지 총 <strong>{myLogs.length}</strong>권의 책을 기록했어요.</p>
          </div>
          <div className="mb-4">
            <h3 className="font-bold text-gray-800 text-lg">나의 기록 목록</h3>
          </div>
          {myLogs.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-2xl shadow-sm border border-dashed border-gray-300">
              <BookOpen size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">아직 기록이 없어요.<br/>첫 독서록을 작성해볼까요?</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myLogs.map(log => (
                <div key={log.id} onClick={() => { setSelectedLog(log); setAppState('view_log'); }} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 active:scale-[0.98] transition-transform cursor-pointer hover:shadow-md">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-gray-800 text-lg line-clamp-1">{log.title}</h4>
                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full whitespace-nowrap">{log.date}</span>
                  </div>
                  <p className="text-sm text-gray-500 line-clamp-2">{log.summary}</p>
                </div>
              ))}
            </div>
          )}
        </div>
        <button onClick={() => setAppState('write_log')} className="fixed bottom-6 right-6 bg-yellow-400 text-gray-900 p-4 rounded-full shadow-lg hover:bg-yellow-500 transition-transform active:scale-90 flex items-center justify-center">
          <PenTool size={28} />
        </button>
      </div>
    );
  };

  const renderTeacherBoard = () => {
    const students = allUsers.filter(u => u.role === 'student');
    const logsToShow = selectedStudentId ? allLogs.filter(log => log.authorId === selectedStudentId) : allLogs;
    return (
      <div className="max-w-2xl mx-auto h-screen flex flex-col">
        <header className="flex justify-between items-center p-4 bg-green-500 text-white shadow-md sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <User className="text-green-100" />
            <h1 className="font-black text-lg">선생님 관리페이지</h1>
          </div>
          <button onClick={handleLogout} className="text-green-100 p-2 hover:bg-green-600 rounded-full">
            <LogOut size={20} />
          </button>
        </header>
        <div className="p-4 bg-white border-b overflow-x-auto flex gap-2 whitespace-nowrap scrollbar-hide">
          <button onClick={() => setSelectedStudentId(null)} className={`px-4 py-2 rounded-full font-bold text-sm transition-colors ${!selectedStudentId ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
            전체 보기
          </button>
          {students.map(student => (
            <button key={student.id} onClick={() => setSelectedStudentId(student.id)} className={`px-4 py-2 rounded-full font-bold text-sm transition-colors ${selectedStudentId === student.id ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'}`}>
              {student.name}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
          <div className="mb-4">
            <h2 className="text-gray-600 font-bold">
              {selectedStudentId ? `${students.find(s => s.id === selectedStudentId)?.name} 학생의 기록 (${logsToShow.length}건)` : `우리 반 전체 기록 (${logsToShow.length}건)`}
            </h2>
          </div>
          {logsToShow.length === 0 ? (
            <div className="text-center py-10"><p className="text-gray-400">작성된 독서기록이 없습니다.</p></div>
          ) : (
            <div className="space-y-4">
              {logsToShow.map(log => (
                <div key={log.id} onClick={() => { setSelectedLog(log); setAppState('view_log'); }} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className="inline-block bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded-md mb-2">{log.authorName} 학생</span>
                      <h4 className="font-bold text-gray-800 text-lg">{log.title}</h4>
                    </div>
                    <span className="text-sm text-gray-400">{log.date}</span>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2 bg-gray-50 p-3 rounded-lg">{log.thoughts}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderWriteLog = () => (
    <div className="max-w-2xl mx-auto min-h-screen bg-white">
      <header className="flex justify-between items-center p-4 border-b sticky top-0 bg-white z-10">
        <button onClick={() => setAppState(loggedInUser.role === 'teacher' ? 'teacher_board' : 'student_board')} className="p-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ChevronLeft size={24} />
        </button>
        <h1 className="font-bold text-lg">새 독서록 쓰기</h1>
        <div className="w-10"></div>
      </header>
      <div className="p-4 space-y-5 pb-24">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">언제 읽었나요?</label>
          <input type="date" className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-yellow-400 text-gray-800" value={writeDate} onChange={(e) => setWriteDate(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">책 제목</label>
          <input type="text" placeholder="예: 어린 왕자" className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-yellow-400 text-gray-800" value={writeTitle} onChange={(e) => setWriteTitle(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">어떤 내용이었나요? (줄거리)</label>
          <textarea rows="4" placeholder="기억에 남는 줄거리를 적어보세요." className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-yellow-400 text-gray-800 resize-none" value={writeSummary} onChange={(e) => setWriteSummary(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">나의 생각과 느낌</label>
          <textarea rows="5" placeholder="책을 읽고 어떤 생각이나 느낌이 들었나요?" className="w-full px-4 py-3 rounded-xl bg-gray-50 border-none focus:ring-2 focus:ring-yellow-400 text-gray-800 resize-none" value={writeThoughts} onChange={(e) => setWriteThoughts(e.target.value)} />
        </div>
      </div>
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t max-w-2xl mx-auto">
        <button onClick={onSaveLog} disabled={isSubmitting} className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-black py-4 rounded-2xl shadow-lg transition-transform active:scale-95 flex justify-center items-center gap-2">
          <CheckCircle size={20} />
          {isSubmitting ? '저장 중...' : '기록 저장하기'}
        </button>
      </div>
    </div>
  );

  const renderViewLog = () => {
    if (!selectedLog) return null;
    const isMyLog = selectedLog.authorUid
      ? selectedLog.authorUid === (useLocalMode ? loggedInUser?.firebaseUid : firebaseUser?.uid)
      : loggedInUser.id === selectedLog.authorId;
    return (
      <div className="max-w-2xl mx-auto min-h-screen bg-gray-50">
        <header className="flex justify-between items-center p-4 bg-white shadow-sm sticky top-0 z-10">
          <button onClick={() => setAppState(loggedInUser.role === 'teacher' ? 'teacher_board' : 'student_board')} className="p-2 text-gray-600 hover:bg-gray-100 rounded-full">
            <ChevronLeft size={24} />
          </button>
          <h1 className="font-bold text-lg text-gray-800">독서 감상문</h1>
          {isMyLog ? (
            <button onClick={onDeleteLog} className="p-2 text-red-500 hover:bg-red-50 rounded-full"><Trash2 size={20} /></button>
          ) : <div className="w-10"></div>}
        </header>
        <div className="p-4 space-y-4 pb-10">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-bold">{selectedLog.authorName}</div>
              <div className="text-gray-400 text-sm">{selectedLog.date}</div>
            </div>
            <h2 className="text-2xl font-black text-gray-800 mb-6 pb-4 border-b-2 border-gray-100">{selectedLog.title}</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-yellow-600 mb-2 flex items-center gap-1"><BookOpen size={16} /> 줄거리</h3>
                <p className="text-gray-700 leading-relaxed bg-yellow-50/50 p-4 rounded-2xl whitespace-pre-wrap">{selectedLog.summary}</p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-green-600 mb-2 flex items-center gap-1"><PenTool size={16} /> 나의 생각과 느낌</h3>
                <p className="text-gray-700 leading-relaxed bg-green-50/50 p-4 rounded-2xl whitespace-pre-wrap">{selectedLog.thoughts}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans selection:bg-yellow-200">
      {toastMsg.text && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-full shadow-lg font-bold text-sm transition-all animate-bounce ${toastMsg.type === 'error' ? 'bg-red-500 text-white' : 'bg-gray-800 text-white'}`}>
          {toastMsg.text}
        </div>
      )}

      {appState === 'login' && renderLogin()}
      {appState === 'signup' && renderSignup()}
      {appState === 'student_board' && renderStudentBoard()}
      {appState === 'teacher_board' && renderTeacherBoard()}
      {appState === 'write_log' && renderWriteLog()}
      {appState === 'view_log' && renderViewLog()}
    </div>
  );
}
