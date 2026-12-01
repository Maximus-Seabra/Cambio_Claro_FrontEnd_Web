// Camada de acesso à API REST (GET, POST, PUT, DELETE) com tratamento de erros.

class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;       // 0 = API indisponível
    this.fields = fields || {}; // erros por campo (validação do servidor)
  }
}

async function request(method, path, body) {
  let resp;
  try {
    resp = await fetch(API_BASE_URL + path, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : {},
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new ApiError(0, "Não foi possível conectar à API. Verifique se o servidor está em execução e tente novamente.");
  }

  if (resp.status === 204) return null;

  let data = null;
  try {
    data = await resp.json();
  } catch (e) {
    /* resposta sem corpo JSON */
  }

  if (!resp.ok) {
    const msg = (data && data.mensagem) || `Erro inesperado (código ${resp.status}).`;
    throw new ApiError(resp.status, msg, data && data.campos);
  }
  return data;
}

const api = {
  list: (path) => request("GET", `/${path}`),
  get: (path, id) => request("GET", `/${path}/${id}`),
  create: (path, body) => request("POST", `/${path}`, body),
  update: (path, id, body) => request("PUT", `/${path}/${id}`, body),
  remove: (path, id) => request("DELETE", `/${path}/${id}`),
};
