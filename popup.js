// 1. Função de exibição das notas
function displayNotes() {
  chrome.storage.sync.get({ notes: [] }, (result) => {
    const listDiv = document.getElementById('notesList');
    if (!listDiv) return; // Segurança: evita erro se o elemento não existir
    
    listDiv.innerHTML = ""; 

    // Criamos uma cópia para não alterar o array original com o reverse()
    const sortedNotes = [...result.notes].reverse();
    sortedNotes.forEach((note) => {
      const item = document.createElement('div');
      item.style.borderBottom = "1px solid #ccc";
      item.style.padding = "8px 0";
      item.style.display = "flex";
      item.style.alignItems = "center";
      item.style.gap = "8px";

     item.innerHTML = `
     <div style="flex-grow: 1;"> 
     <small style="color: #888;">${note.date}</small><br>
     <span>${note.text}</span>
     </div>
     <button class="delete-link" data-id="${note.id}" style="color: red; border: none; background: none; cursor: pointer; font-weight: bold; padding: 0; margin: 0; width: 30px; height: 24px; flex-shrink: 0; align-self: center;">X</button>
     `;
      listDiv.appendChild(item);
    });

    const deleteButtons = document.querySelectorAll('.delete-link');
    deleteButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idParaDeletar = parseInt(e.target.getAttribute('data-id'));
        removerNota(idParaDeletar);
      });
    });
  });
}

// 2. Evento de Clique do Botão
document.getElementById('saveBtn').addEventListener('click', () => {
  const noteInput = document.getElementById('noteInput');
  const note = noteInput.value;
  const newNote = {
    id: Date.now(), // ID único baseado no timestamp
    text: note,
    date: new Date().toLocaleString()
  };

  if (note) {
    chrome.storage.sync.get({ notes: [] }, (result) => {
      const notes = result.notes;
      notes.push(newNote);

      chrome.storage.sync.set({ notes: notes }, () => {
        document.getElementById('status').innerText = chrome.i18n.getMessage('saved_success');
        noteInput.value = "";
        displayNotes(); 
      });
    });
  }
});
// Evento de Clique do Botão de Limpar
document.getElementById('clearBtn').addEventListener('click', () => {
  if (confirm("Deseja apagar todas as notas?")) {
    chrome.storage.sync.set({ notes: [] }, () => {
      document.getElementById('status').innerText = chrome.i18n.getMessage('all_notes_cleared');
      displayNotes();
    });
  }
});

// Função para deletar uma nota específica
function removerNota(id) {
  chrome.storage.sync.get({ notes: [] }, (result) => {
    // filtro para remover a nota com o ID correspondente
    const notasfiltradas = result.notes.filter(nota => nota.id !== id);
    // guardar a nova lista de notas sem a nota deletada
    chrome.storage.sync.set({ notes: notasfiltradas }, () => {
      document.getElementById('status').innerText = chrome.i18n.getMessage('note_deleted_success');
      displayNotes(); //atualiza a exibição das notas
    });
  });
}

// Função para aplicar traduções
function aplicarTraducoes() {
  const tituloNota = chrome.i18n.getMessage("new_note");
  const textoBotao = chrome.i18n.getMessage("save_button");
  const placeholderInput = chrome.i18n.getMessage("input_placeholder");
  const textoBotaoLimpar = chrome.i18n.getMessage("clear_button");

  if (tituloNota) {
    document.getElementById('newNoteTitle').innerText = tituloNota;
  }
  if (textoBotao) {
    document.getElementById('saveBtn').innerText = textoBotao;
  }
  if (placeholderInput) {
    document.getElementById('noteInput').placeholder = placeholderInput;
  }
  if (textoBotaoLimpar) {
    document.getElementById('clearBtn').innerText = textoBotaoLimpar;
  }
}

// 3. Carregamento inicial ao abrir o Popup
document.addEventListener('DOMContentLoaded', () => {
  aplicarTraducoes(); // Injeta as traduções primeiro
  displayNotes();
  
  // Captura automática do link ao abrir
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      document.getElementById('noteInput').value = `Link: ${tabs[0].url}\n Title: `;
    }
  });
});