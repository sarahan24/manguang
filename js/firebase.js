// Firebase 연결, 인증과 실시간 구독
async function initializeCloud() {
  const { initializeApp } = await import(
    "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"
  );
  const { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } = await import(
    "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"
  );
  const { getFirestore, doc, getDoc, setDoc, collection, addDoc, onSnapshot } = await import(
    "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js"
  );
  const firebaseConfig = {
    apiKey: "AIzaSyAOQAeqt3jHzJCSq2Lx9r4paSvscUOzv10",
    authDomain: "mannam-sgoaangjang.firebaseapp.com",
    projectId: "mannam-sgoaangjang",
    storageBucket: "mannam-sgoaangjang.firebasestorage.app",
    messagingSenderId: "709613850878",
    appId: "1:709613850878:web:4fb7007dae4f94429ad5af",
    measurementId: "G-3ZC6B12TR2",
  };
  const app = initializeApp(firebaseConfig),
    auth = getAuth(app),
    db = getFirestore(app);
  let admin = true,
    feedbackUnsub = null,
    saveQueue = Promise.resolve();
  const mainRef = doc(db, "appData", "main");
  window.arenaCloud = {
    isAdmin: () => admin,
    login: async (email, password) => {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      admin = true;
      window.arenaSetAuthUI?.(admin, cred.user.email || "");
      return cred;
    },
    logout: () => signOut(auth),
    saveMain: (data) => {
      if (!admin) return Promise.reject(new Error("관리자 로그인이 필요합니다."));
      const snapshot = JSON.parse(JSON.stringify(data));
      saveQueue = saveQueue.then(() =>
        setDoc(mainRef, { ...snapshot, updatedAt: new Date().toISOString() }),
      );
      return saveQueue;
    },
    submitFeedback: async (data) => {
      await addDoc(collection(db, "feedback"), data);
    },
  };
  onAuthStateChanged(auth, async (user) => {
    admin = !!user && true;
    window.arenaSetAuthUI?.(admin, user?.email || "");
    try {
      const snap = await getDoc(mainRef);
      if (snap.exists()) window.arenaApplyMainData?.(snap.data());
      else if (admin) {
        const local = window.arenaGetMainData?.();
        if (
          local &&
          confirm(
            "온라인 데이터가 아직 없습니다. 현재 브라우저의 데이터를 최초 온라인 데이터로 등록할까요?",
          )
        ) {
          await setDoc(mainRef, { ...local, updatedAt: new Date().toISOString() });
        }
      }
    } catch (e) {
      console.error(e);
      alert(
        "온라인 데이터 불러오기 실패: " +
          e.message +
          "\nFirestore 규칙과 프로젝트 설정을 확인해 주세요.",
      );
    }
    if (feedbackUnsub) feedbackUnsub();
    feedbackUnsub = onSnapshot(
      collection(db, "feedback"),
      (snap) => {
        const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        window.arenaApplyFeedback?.(items);
      },
      (err) => console.error("피드백 구독 오류", err),
    );
  });
}
initializeCloud().catch((error) => console.error("Firebase 초기화 실패", error));
