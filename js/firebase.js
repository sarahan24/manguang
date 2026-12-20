// Firebase 연결, 인증과 실시간 구독
async function initializeCloud() {
  const { initializeApp } = await import(
    "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"
  );
  const { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } = await import(
    "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"
  );
  const { getFirestore, doc, getDoc, getDocsFromServer, runTransaction, collection, addDoc, onSnapshot } = await import(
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
  const adminUid = "pQ3vQw3LGeTJh8tlRzJ0J45Dmc43";
  const mainRef = doc(db, "appData", "main");
  const feedbackRef = collection(db, "feedback");
  let admin = false;
  let revision;
  let saveQueue = Promise.resolve();
  let feedbackUnsub = null;
  let generation = 0;

  function version(snap) {
    return snap.exists() ? snap.data().revision ?? snap.data().updatedAt ?? "legacy" : null;
  }

  async function saveMain(data, replacement) {
    if (!admin || revision === undefined) throw Error("관리자 로그인과 데이터 로딩을 확인해 주세요.");
    const session = generation;
    const snapshot = JSON.parse(JSON.stringify(data));
    const write = saveQueue.then(async () => {
      const existing = replacement ? await getDocsFromServer(feedbackRef) : null;
      const next = doc(collection(db, "appData")).id;
      await runTransaction(db, async (tx) => {
        const current = await tx.get(mainRef);
        if (!admin || session !== generation || version(current) !== revision)
          throw Error("데이터가 변경되었습니다. 새로고침 후 다시 시도해 주세요.");
        if (existing) {
          for (const item of existing.docs) tx.delete(item.ref);
          for (const item of replacement) {
            const { playerId, author, rating, text, date = "" } = item;
            tx.set(doc(feedbackRef), { playerId, author, rating, text, date });
          }
        }
        tx.set(mainRef, { ...snapshot, revision: next, updatedAt: new Date().toISOString() });
      });
      if (session === generation) revision = next;
    });
    saveQueue = write.catch(() => {});
    return write;
  }

  window.arenaCloud = {
    isAdmin: () => admin,
    login: async (email, password) => {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      if (cred.user.uid !== adminUid) {
        await signOut(auth);
        throw Error("관리자 계정이 아닙니다.");
      }
      admin = true;
      return cred;
    },
    logout: () => signOut(auth),
    saveMain,
    submitFeedback: async (data) => {
      await addDoc(collection(db, "feedback"), data);
    },
  };
  onAuthStateChanged(auth, async (user) => {
    const session = ++generation;
    revision = undefined;
    admin = user?.uid === adminUid;
    window.arenaSetAuthUI?.(admin, user?.email || "");
    try {
      const snap = await getDoc(mainRef);
      if (session !== generation) return;
      revision = version(snap);
      if (snap.exists()) window.arenaApplyMainData?.(snap.data());
      else if (admin) {
        const local = window.arenaGetMainData?.();
        if (
          local &&
          confirm(
            "온라인 데이터가 아직 없습니다. 현재 브라우저의 데이터를 최초 온라인 데이터로 등록할까요?",
          )
        ) {
          await saveMain(local);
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
    if (session !== generation) return;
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
