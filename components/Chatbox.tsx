"use client";

import { useState, useEffect, useRef } from "react";
import { MessageSquare, X, Send, LogOut, ChevronLeft } from "lucide-react";
import { db } from "@/lib/firebase";
import { ref, onValue, push, set, update } from "firebase/database";

interface Message {
  id: string;
  text: string;
  sender: "user" | "admin";
  timestamp: number;
}

interface ChatMetadata {
  id: string;
  lastMessage: string;
  lastMessageTime: number;
  unreadByAdmin: boolean;
  unreadByUser: boolean;
}

export function Chatbox() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userId, setUserId] = useState<string>("");

  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  // Admin specific
  const [chats, setChats] = useState<ChatMetadata[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const [hasUnreadUser, setHasUnreadUser] = useState(false);
  const [hasAnyUnreadAdmin, setHasAnyUnreadAdmin] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize
  useEffect(() => {
    const storedAdmin = localStorage.getItem("chat_isAdmin");
    if (storedAdmin === "true") setIsAdmin(true);

    let storedUserId = localStorage.getItem("chat_userId");
    if (!storedUserId) {
      storedUserId = "guest_" + Math.random().toString(36).substring(2, 9);
      localStorage.setItem("chat_userId", storedUserId);
    }
    setUserId(storedUserId);
  }, []);

  // Admin: Subscribe to all chats metadata
  useEffect(() => {
    if (!isAdmin) return;
    const metadataRef = ref(db, "metadata");
    const unsub = onValue(metadataRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const chatsList = Object.keys(data)
          .map((key) => ({
            id: key,
            ...data[key],
          }))
          .sort((a, b) => b.lastMessageTime - a.lastMessageTime);

        setChats(chatsList);
        setHasAnyUnreadAdmin(chatsList.some((c) => c.unreadByAdmin));
      } else {
        setChats([]);
        setHasAnyUnreadAdmin(false);
      }
    });
    return () => unsub();
  }, [isAdmin]);

  // Messages Subscription
  useEffect(() => {
    const activeUserId = isAdmin ? selectedUserId : userId;
    if (!activeUserId) return;

    const messagesRef = ref(db, `chats/${activeUserId}/messages`);
    const unsub = onValue(messagesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setMessages(
          Object.keys(data)
            .map((k) => ({ id: k, ...data[k] } as Message))
            .sort((a, b) => a.timestamp - b.timestamp)
        );
        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      } else {
        setMessages([]);
      }
    });

    return () => unsub();
  }, [isAdmin, selectedUserId, userId]);

  // Determine unread status for guest
  useEffect(() => {
    if (isAdmin || !userId) return;
    const userRef = ref(db, `metadata/${userId}`);
    const unsub = onValue(userRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setHasUnreadUser(data.unreadByUser || false);
        // Mark as read if open
        if (isOpen && data.unreadByUser) {
          update(ref(db, `metadata/${userId}`), { unreadByUser: false });
        }
      }
    });
    return () => unsub();
  }, [isAdmin, userId, isOpen]);

  // Admin marking as read when opening a specific chat
  useEffect(() => {
    if (isAdmin && selectedUserId && isOpen) {
      update(ref(db, `metadata/${selectedUserId}`), { unreadByAdmin: false });
    }
  }, [isAdmin, selectedUserId, isOpen, messages]);

  // Ensure scroll top bottom when new message arrives
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    // Login command
    if (inputText.trim() === "/iamadmin30345") {
      setIsAdmin(true);
      localStorage.setItem("chat_isAdmin", "true");
      setInputText("");
      return;
    }

    const text = inputText.trim();
    setInputText("");

    const activeUserId = isAdmin ? selectedUserId : userId;
    if (!activeUserId) return;

    const sender = isAdmin ? "admin" : "user";
    const ts = Date.now();

    const newMessageRef = push(ref(db, `chats/${activeUserId}/messages`));
    await set(newMessageRef, { text, sender, timestamp: ts });

    await update(ref(db, `metadata/${activeUserId}`), {
      lastMessage: text,
      lastMessageTime: ts,
      unreadByAdmin: !isAdmin,
      unreadByUser: isAdmin,
    });
  };

  const handleLogoutAdmin = () => {
    setIsAdmin(false);
    setSelectedUserId(null);
    localStorage.removeItem("chat_isAdmin");
  };

  const formatTime = (ts: number) => {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const showRedDot = !isOpen && (isAdmin ? hasAnyUnreadAdmin : hasUnreadUser);

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-500 hover:bg-indigo-600 shadow-xl shadow-indigo-500/20 rounded-full flex items-center justify-center text-white transition-transform hover:scale-105 z-50 group"
      >
        <div className={`transition-transform duration-300 ${isOpen ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"} absolute`}>
            <MessageSquare size={24} />
        </div>
        <div className={`transition-transform duration-300 ${isOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"} absolute`}>
            <X size={24} />
        </div>

        {showRedDot && (
          <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-rose-500 rounded-full border-2 border-[#0a0c10]" />
        )}
      </button>

      {/* Chat Window */}
      <div 
        className={`fixed bottom-24 right-6 w-[350px] max-w-[calc(100vw-48px)] h-[500px] max-h-[calc(100vh-120px)] bg-[#181d29] border border-[#282d39] rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right ${
            isOpen ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-95 pointer-events-none"
        }`}
      >
        {/* Header */}
        <div className="h-16 border-b border-[#282d39] flex items-center justify-between px-4 bg-[#12161f] shrink-0">
          <div className="flex items-center gap-2">
            {isAdmin && selectedUserId && (
              <button
                onClick={() => setSelectedUserId(null)}
                className="text-slate-400 hover:text-white mr-1 transition-colors"
                title="Back to list"
              >
                <ChevronLeft size={20} />
              </button>
            )}
            <div className="flex flex-col">
              <span className="font-semibold text-white tracking-tight">
                {isAdmin ? (selectedUserId ? selectedUserId : "Admin Area") : "Support Chat"}
              </span>
              <span className="text-[10px] text-emerald-400 flex items-center gap-1 font-medium">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                {isAdmin ? "Online" : "We usually reply instantly"}
              </span>
            </div>
          </div>
          {isAdmin && (
            <button
              onClick={handleLogoutAdmin}
              className="text-slate-400 hover:text-rose-400 transition-colors p-2"
              title="Logout Admin"
            >
              <LogOut size={16} />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-[#0a0c10] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-[#282d39] [&::-webkit-scrollbar-thumb]:rounded-full">
          {isAdmin && !selectedUserId ? (
            // Chat List for Admin
            <div className="flex flex-col gap-2">
              {chats.length === 0 ? (
                <div className="flex flex-col items-center justify-center p-8 text-slate-500 h-full">
                  <p className="text-sm">No active chats.</p>
                </div>
              ) : (
                chats.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => setSelectedUserId(chat.id)}
                    className={`flex flex-col items-start p-3 rounded-xl border text-left transition-colors ${
                      chat.unreadByAdmin
                        ? "bg-indigo-500/10 border-indigo-500/30 shadow-[inset_4px_0_0_rgba(99,102,241,1)]"
                        : "bg-[#1e2333] border-[#282d39] hover:bg-[#282d39]"
                    }`}
                  >
                    <div className="flex justify-between w-full items-center mb-1 gap-2">
                      <span className="font-semibold text-sm text-white flex items-center gap-2 truncate">
                        {chat.id}
                        {chat.unreadByAdmin && (
                          <span className="w-2 h-2 bg-indigo-500 rounded-full shrink-0" />
                        )}
                      </span>
                      <span className="text-[10px] text-slate-500 shrink-0">
                        {formatTime(chat.lastMessageTime)}
                      </span>
                    </div>
                    <p className={`text-xs w-full truncate ${chat.unreadByAdmin ? "text-indigo-200 font-medium" : "text-slate-400"}`}>
                      {chat.lastMessage}
                    </p>
                  </button>
                ))
              )}
            </div>
          ) : (
            // Chat Interface (Guest or Admin interacting with selected user)
            <div className="flex flex-col gap-3 min-h-full justify-end relative">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center text-slate-500 gap-2 absolute inset-0 pb-4 pointer-events-none">
                  <MessageSquare size={32} className="opacity-50" />
                  <p className="text-sm font-medium">No messages yet.</p>
                  <p className="text-xs">Send a message to start chatting.</p>
                </div>
              )}
              {messages.map((msg) => {
                const isMine = (isAdmin && msg.sender === "admin") || (!isAdmin && msg.sender === "user");
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-[80%] ${isMine ? "self-end" : "self-start"}`}
                  >
                    <div
                      className={`px-3.5 py-2 text-[13px] leading-relaxed shadow-sm ${
                        isMine
                          ? "bg-indigo-500 text-white rounded-2xl rounded-tr-sm"
                          : "bg-[#1e2333] border border-[#282d39] text-slate-200 rounded-2xl rounded-tl-sm"
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className={`text-[9px] text-slate-500 mt-1 px-1 ${isMine ? "text-right" : "text-left"}`}>
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>
                );
              })}
              <div ref={messagesEndRef} className="h-0" />
            </div>
          )}
        </div>

        {/* Footer Input */}
        {(!isAdmin || selectedUserId) && (
          <div className="p-3 bg-[#12161f] border-t border-[#282d39] shrink-0">
            <form
              onSubmit={handleSendMessage}
              className="flex items-center bg-[#1e2333] rounded-full pl-4 pr-1.5 py-1.5 border border-[#282d39] focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 transition-all"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={isAdmin ? "Type reply..." : "Type your message..."}
                className="flex-1 bg-transparent border-none outline-none text-sm text-white placeholder:text-slate-500"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="w-8 h-8 rounded-full bg-indigo-500 flex flex-col items-center justify-center text-white disabled:opacity-50 disabled:bg-[#282d39] transition-colors ml-2"
              >
                <Send size={14} className="ml-0.5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </>
  );
}
