// এই ফাইল https://zeofactorial.github.io/firebase-messaging-sw.js ঠিকানায় থাকতে হবে
// (অর্থাৎ zeofactorial.github.io নামের আলাদা রিপোর একদম রুটে)। অ্যাপ থাকে /mychat/ এ।
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

// lib/web_push.dart-এর মানগুলোর সাথে হুবহু মেলাও
firebase.initializeApp({
  apiKey: 'AIzaSyBTJ0vj1UE-IygmI0s-oarxCPXwKZx8uWs',
  authDomain: 'mychat-66cae.firebaseapp.com',
  projectId: 'mychat-66cae',
  messagingSenderId: '37709995230',
  appId: '1:37709995230:web:9e6e9cbf9127835aa7764f',
});

const messaging = firebase.messaging();

// অ্যাপ বন্ধ/ব্যাকগ্রাউন্ডে থাকলে (সার্ভার শুধু data পাঠালে) নোটিফিকেশন দেখায়
messaging.onBackgroundMessage((payload) => {
  if (payload.notification) return; // FCM নিজেই দেখায়
  const d = payload.data || {};
  const isCall = d.type === 'call';
  return self.registration.showNotification(d.title || 'MyChat', {
    body: d.body || '',
    icon: '/mychat/icons/Icon-192.png',
    badge: '/mychat/icons/Icon-192.png',
    tag: isCall ? 'call' : (d.conversation_id || 'msg'),
    renotify: true,
    requireInteraction: isCall,
    vibrate: isCall ? [400, 200, 400, 200, 400, 200, 400] : [150],
    data: d,
  });
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const d = event.notification.data || {};
  const url = d.conversation_id ? '/mychat/?c=' + encodeURIComponent(d.conversation_id) : '/mychat/';
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ('focus' in c) {
          c.focus();
          if ('navigate' in c && d.conversation_id) c.navigate(url);
          return;
        }
      }
      return clients.openWindow(url);
    })
  );
});
