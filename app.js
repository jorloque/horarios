(function(){
  const STORAGE_KEY = 'reparto-horario-v1';
  const NUM_COLUMNAS = 8;

  const defaultState = () => ({
    nombresColumnas: Array.from({length: NUM_COLUMNAS}, (_, i) => `Profesor/a ${i+1}`),
    fichas: [
      {id: crear_id(), nombre:'1DAW', horas:8, col:'banco'},
      {id: crear_id(), nombre:'2DAW', horas:6, col:'banco'},
      {id: crear_id(), nombre:'1DAM', horas:5, col:'banco'},
      {id: crear_id(), nombre:'BD', horas:4, col:'banco'}
    ]
  });

  function crear_id(){
    return 'f_' + Math.random().toString(36).slice(2, 10);
  }

  function cargarEstado(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if(!raw) return defaultState();
      const parsed = JSON.parse(raw);
      if(!parsed.fichas || !parsed.nombresColumnas) return defaultState();
      return parsed;
    }catch(e){
      console.warn('No se pudo leer el estado guardado, se usa el estado por defecto.', e);
      return defaultState();
    }
  }

  function guardarEstado(){
    try{
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }catch(e){
      console.warn('No se pudo guardar el estado.', e);
    }
  }

  let state = cargarEstado();

  // ---------- Render ----------

  const casillero = document.getElementById('casillero');
  const bandejaBanco = document.getElementById('bandeja-banco');
  const conteoBanco = document.getElementById('conteo-banco');

  function render(){
    // Casillero de columnas
    casillero.innerHTML = '';
    for(let i=0; i<NUM_COLUMNAS; i++){
      const colId = 'col' + i;
      const columna = document.createElement('div');
      columna.className = 'columna';

      const tab = document.createElement('div');
      tab.className = 'columna-tab';
      tab.innerHTML = `<div class="num-col">Columna ${i+1}</div>
        <input type="text" value="${escapeAttr(state.nombresColumnas[i])}" maxlength="22" data-col-index="${i}">`;

      const cuerpo = document.createElement('div');
      cuerpo.className = 'columna-cuerpo';
      cuerpo.dataset.col = colId;

      const total = document.createElement('div');
      total.className = 'columna-total';
      const horasCol = sumaHoras(colId);
      total.innerHTML = `<div class="lbl">Horas/semana</div><div class="valor" data-total-col="${colId}">${formatoHoras(horasCol)}</div>`;

      columna.appendChild(tab);
      columna.appendChild(cuerpo);
      columna.appendChild(total);
      casillero.appendChild(columna);

      state.fichas.filter(f => f.col === colId).forEach(f => cuerpo.appendChild(crearFichaEl(f)));
    }

    // Banco
    bandejaBanco.innerHTML = '';
    const fichasBanco = state.fichas.filter(f => f.col === 'banco');
    fichasBanco.forEach(f => bandejaBanco.appendChild(crearFichaEl(f)));
    conteoBanco.textContent = fichasBanco.length + (fichasBanco.length === 1 ? ' ficha' : ' fichas');

    attachDropZones();
  }

  function escapeAttr(str){
    return String(str).replace(/"/g, '&quot;');
  }

  function formatoHoras(n){
    // sin decimales si es entero
    return (Math.round(n*100)/100).toString().replace(/\.0$/, '');
  }

  function sumaHoras(colId){
    return state.fichas
      .filter(f => f.col === colId)
      .reduce((acc, f) => acc + Number(f.horas), 0);
  }

  function crearFichaEl(ficha){
    const el = document.createElement('div');
    el.className = 'ficha';
    el.draggable = true;
    el.dataset.id = ficha.id;
    el.style.setProperty('--tilt', ((ficha.id.charCodeAt(2) % 5) - 2) + 'deg');
    el.innerHTML = `
      <button class="quitar" title="Eliminar ficha" data-quitar="${ficha.id}">×</button>
      <div class="nombre">${escapeHtml(ficha.nombre)}</div>
      <div class="horas"><span class="num">${formatoHoras(ficha.horas)}</span><span class="lbl">h/sem</span></div>
    `;

    el.addEventListener('dragstart', (e) => {
      e.dataTransfer.setData('text/plain', ficha.id);
      el.classList.add('dragging');
    });
    el.addEventListener('dragend', () => el.classList.remove('dragging'));

    el.querySelector('[data-quitar]').addEventListener('click', (e) => {
      e.stopPropagation();
      state.fichas = state.fichas.filter(f => f.id !== ficha.id);
      guardarEstado();
      render();
    });

    return el;
  }

  function escapeHtml(str){
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // ---------- Drag & drop ----------

  function attachDropZones(){
    const zonas = [bandejaBanco, ...casillero.querySelectorAll('.columna-cuerpo')];
    zonas.forEach(zona => {
      zona.addEventListener('dragover', (e) => {
        e.preventDefault();
        zona.classList.add('drag-over');
      });
      zona.addEventListener('dragleave', () => zona.classList.remove('drag-over'));
      zona.addEventListener('drop', (e) => {
        e.preventDefault();
        zona.classList.remove('drag-over');
        const id = e.dataTransfer.getData('text/plain');
        const ficha = state.fichas.find(f => f.id === id);
        if(!ficha) return;
        const destino = zona.dataset.col;
        if(ficha.col === destino) return;
        ficha.col = destino;
        guardarEstado();
        render();
        sellarTotal(destino);
      });
    });
  }

  function sellarTotal(colId){
    const el = document.querySelector(`[data-total-col="${colId}"]`);
    if(!el) return;
    el.classList.remove('sellado');
    requestAnimationFrame(() => {
      el.classList.add('sellado');
      setTimeout(() => el.classList.remove('sellado'), 220);
    });
  }

  // ---------- Formulario: añadir ficha ----------

  document.getElementById('form-nueva').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    const nombre = form.nombre.value.trim();
    const horas = parseFloat(form.horas.value);
    if(!nombre || isNaN(horas)) return;

    state.fichas.push({ id: crear_id(), nombre, horas, col: 'banco' });
    guardarEstado();
    render();
    form.reset();
    form.nombre.focus();
  });

  // ---------- Nombres de columnas editables ----------

  casillero.addEventListener('change', (e) => {
    if(e.target.matches('[data-col-index]')){
      const idx = Number(e.target.dataset.colIndex);
      const valor = e.target.value.trim() || `Profesor/a ${idx+1}`;
      state.nombresColumnas[idx] = valor;
      guardarEstado();
    }
  });

  // ---------- Reset ----------

  document.getElementById('btn-reset').addEventListener('click', () => {
    if(!confirm('¿Vaciar todas las fichas y restaurar los nombres de columnas? Esta acción no se puede deshacer.')) return;
    state = defaultState();
    guardarEstado();
    render();
  });

  render();
})();
