import { useState, useEffect, useCallback } from "react";
import { api } from "@/api/frisoldasApi";
import { Save, Plus, Trash2, UserCog, KeyRound } from "lucide-react";

export default function PainelConta() {
  const [me, setMe] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);
  const [slotsRemaining, setSlotsRemaining] = useState(5);
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({
    username: "",
    full_name: "",
    password: "",
    current_password: "",
  });
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [profileSaving, setProfileSaving] = useState(false);
  const [newUser, setNewUser] = useState({ username: "", password: "", full_name: "" });
  const [userMsg, setUserMsg] = useState({ type: "", text: "" });
  const [userSaving, setUserSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [user, data] = await Promise.all([api.admin.me(), api.admin.listUsers()]);
      setMe(user);
      setProfileForm((f) => ({
        ...f,
        username: user.username || "",
        full_name: user.full_name || "",
        password: "",
        current_password: "",
      }));
      setAdminUsers(data.users || []);
      setSlotsRemaining(data.slotsRemaining ?? 0);
    } catch {
      setAdminUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: "", text: "" });
    const changingUser = profileForm.username !== (me?.username || "");
    const changingPass = !!profileForm.password;

    if ((changingUser || changingPass) && !profileForm.current_password) {
      setProfileMsg({ type: "error", text: "Informe a senha atual para alterar usuário ou senha" });
      return;
    }

    setProfileSaving(true);
    try {
      const body = {
        full_name: profileForm.full_name,
        current_password: profileForm.current_password || undefined,
      };
      if (changingUser) body.username = profileForm.username;
      if (changingPass) body.password = profileForm.password;

      const updated = await api.admin.updateMe(body);
      setMe(updated);
      setProfileForm((f) => ({ ...f, password: "", current_password: "" }));
      setProfileMsg({ type: "ok", text: "Dados atualizados com sucesso" });
      window.dispatchEvent(new Event("painel-user-updated"));
    } catch (err) {
      setProfileMsg({ type: "error", text: err.message || "Erro ao salvar" });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setUserMsg({ type: "", text: "" });
    if (!newUser.username.trim() || !newUser.password) {
      setUserMsg({ type: "error", text: "Usuário e senha são obrigatórios" });
      return;
    }
    setUserSaving(true);
    try {
      await api.admin.createUser({
        username: newUser.username.trim(),
        password: newUser.password,
        full_name: newUser.full_name.trim() || newUser.username.trim(),
      });
      setNewUser({ username: "", password: "", full_name: "" });
      setUserMsg({ type: "ok", text: "Usuário criado com sucesso" });
      load();
    } catch (err) {
      setUserMsg({ type: "error", text: err.message || "Erro ao criar usuário" });
    } finally {
      setUserSaving(false);
    }
  };

  const handleDeleteUser = async (id, username) => {
    if (!confirm(`Excluir o usuário "${username}"?`)) return;
    try {
      await api.admin.deleteUser(id);
      load();
    } catch (err) {
      alert(err.message || "Erro ao excluir");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="w-8 h-8 border-4 border-frisblue/30 border-t-frisblue rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
        <h2 className="font-bold text-sm text-gray-800 flex items-center gap-2 mb-3">
          <UserCog className="w-4 h-4 text-frisblue" /> Minha conta
        </h2>
        <p className="text-[10px] text-gray-500 mb-3">
          Padrão: usuário <strong>admin</strong> / senha <strong>admin123</strong>. Para trocar usuário ou senha, informe a senha atual.
        </p>
        <form onSubmit={handleProfileSave} className="space-y-3">
          <input
            type="text"
            placeholder="Nome exibido"
            value={profileForm.full_name}
            onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Usuário de login"
            value={profileForm.username}
            onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
          />
          <input
            type="password"
            placeholder="Nova senha (opcional)"
            value={profileForm.password}
            onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
          />
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <KeyRound className="w-3.5 h-3.5" />
            <span>Senha atual (obrigatória ao alterar usuário ou senha)</span>
          </div>
          <input
            type="password"
            placeholder="Senha atual"
            value={profileForm.current_password}
            onChange={(e) => setProfileForm({ ...profileForm, current_password: e.target.value })}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
          />
          {profileMsg.text && (
            <p className={`text-xs text-center ${profileMsg.type === "ok" ? "text-green-600" : "text-red-500"}`}>
              {profileMsg.text}
            </p>
          )}
          <button
            type="submit"
            disabled={profileSaving}
            className="w-full frisoldas-gradient text-white font-bold py-3 rounded-2xl flex items-center justify-center gap-2 text-sm"
          >
            <Save className="w-4 h-4" /> {profileSaving ? "Salvando..." : "Salvar minha conta"}
          </button>
        </form>
      </section>

      <section className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
        <h2 className="font-bold text-sm text-gray-800 mb-1">Usuários do painel</h2>
        <p className="text-[10px] text-gray-500 mb-3">
          Até 5 usuários adicionais ({adminUsers.length}/6 cadastrados · {slotsRemaining} vaga(s))
        </p>
        <div className="space-y-2 mb-4">
          {adminUsers.map((u) => (
            <div
              key={u.id}
              className="flex items-center justify-between gap-2 border border-gray-100 rounded-xl px-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-800 truncate">
                  {u.username}
                  {u.id === me?.id ? " (você)" : ""}
                </p>
                <p className="text-[10px] text-gray-400 truncate">{u.full_name}</p>
              </div>
              {u.id !== me?.id && (
                <button
                  type="button"
                  onClick={() => handleDeleteUser(u.id, u.username)}
                  className="p-1.5 bg-red-50 rounded-lg text-red-500 flex-shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        {slotsRemaining > 0 ? (
          <form onSubmit={handleAddUser} className="space-y-3 border-t border-gray-100 pt-4">
            <p className="text-xs font-semibold text-gray-700 flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Novo usuário
            </p>
            <input
              type="text"
              required
              placeholder="Usuário"
              value={newUser.username}
              onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Nome (opcional)"
              value={newUser.full_name}
              onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Senha (mín. 6 caracteres)"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm"
            />
            {userMsg.text && (
              <p className={`text-xs text-center ${userMsg.type === "ok" ? "text-green-600" : "text-red-500"}`}>
                {userMsg.text}
              </p>
            )}
            <button
              type="submit"
              disabled={userSaving}
              className="w-full bg-frisblue text-white font-bold py-3 rounded-2xl text-sm"
            >
              {userSaving ? "Criando..." : "Adicionar usuário"}
            </button>
          </form>
        ) : (
          <p className="text-xs text-amber-600 text-center py-2">Limite de 6 usuários atingido.</p>
        )}
      </section>
    </div>
  );
}
