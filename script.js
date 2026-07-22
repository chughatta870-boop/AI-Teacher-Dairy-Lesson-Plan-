let diary = JSON.parse(localStorage.getItem('teacherDiary')) || [];
let editingId = null; // Edit mode track karne ke liye

// Mode Switch
document.getElementById('teacherMode').onclick = () => {
  document.getElementById('teacherPanel').style.display='block';
  document.getElementById('headPanel').style.display='none';
  document.querySelectorAll('.mode-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('teacherMode').classList.add('active');
  loadDiary();
}

document.getElementById('headMode').onclick = () => {
  document.getElementById('teacherPanel').style.display='none';
  document.getElementById('headPanel').style.display='block';
  document.querySelectorAll('.mode-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('headMode').classList.add('active');
  loadAllDiaries();
}

// Teacher name ya class change ho to diary reload
document.getElementById('teacherName').addEventListener('input', loadDiary);
document.getElementById('classSelect').addEventListener('change', loadDiary);

// AI Lesson Plan Generator
document.getElementById('generateBtn').onclick = () => {
  let topic = document.getElementById('topic').value.trim();
  let subject = document.getElementById('subject').value.trim();
  let className = document.getElementById('classSelect').value;
  let date = document.getElementById('lessonDate').value;
  
  if(!topic || !subject || !className || !document.getElementById('teacherName').value) { 
    alert('Please Teacher Naam, Class, Subject aur Topic fill karein'); 
    return; 
  }

  let lesson = `
    <h3>Lesson Plan: ${topic}</h3>
    <p><b>Date:</b> ${date} | <b>Class:</b> ${className} | <b>Subject:</b> ${subject} | <b>Teacher:</b> ${document.getElementById('teacherName').value}</p>
    <hr>
    <p><b>1. Objectives:</b> Bachay ${topic} ke mafhoom ko samjhen aur class me istemal kar saken.</p>
    <p><b>2. Teaching Aids:</b> Chart, Board, Marker, Flashcards, Real Objects</p>
    <p><b>3. Previous Knowledge:</b> Pichle topic se 2 sawal.</p>
    <p><b>4. Introduction:</b> ${topic} ke bare me class se sawal jawab.</p>
    <p><b>5. Presentation:</b> Topic ki tafseel, misalain, board work aur samjhana.</p>
    <p><b>6. Activity:</b> Class me ${topic} se mutaliq 3 sawal likhwa kar group me solve karwaye jayen.</p>
    <p><b>7. Evaluation:</b> 2 sawal zabani pooch kar understanding check karna.</p>
    <p><b>8. Homework:</b> ${topic} par 5 jumlay ya 3 sawal likh kar laana.</p>
  `;
  document.getElementById('lessonContent').innerHTML = lesson;
  document.getElementById('lessonOutput').style.display='block';
  editingId = null; // Naya plan hai
  document.getElementById('saveBtn').innerText = '💾 Save to Diary';
}

// Save to Diary - Naya ya Edit
document.getElementById('saveBtn').onclick = () => {
  let entry = {
    id: editingId || Date.now(),
    teacher: document.getElementById('teacherName').value,
    class: document.getElementById('classSelect').value,
    subject: document.getElementById('subject').value,
    date: document.getElementById('lessonDate').value,
    topic: document.getElementById('topic').value,
    content: document.getElementById('lessonContent').innerHTML,
    remark: editingId ? diary.find(d=>d.id==editingId).remark : ""
  };
  
  if(editingId) {
    diary = diary.map(d=> d.id==editingId ? entry : d);
    alert('Diary Update ho gaya!');
  } else {
    diary.push(entry);
    alert('Diary me Save ho gaya!');
  }
  
  localStorage.setItem('teacherDiary', JSON.stringify(diary));
  resetForm();
  loadDiary();
}

// Reset Form after Save
function resetForm() {
  document.getElementById('topic').value = '';
  document.getElementById('lessonContent').innerHTML = '';
  document.getElementById('lessonOutput').style.display='none';
  editingId = null;
  document.getElementById('saveBtn').innerText = '💾 Save to Diary';
}

// Load Diary
function loadDiary() {
  let list = document.getElementById('diaryList');
  let teacher = document.getElementById('teacherName').value;
  let filtered = diary.filter(d=>d.teacher==teacher);
  
  if(filtered.length == 0) {
    list.innerHTML = `<p style="text-align:center; color:#777;">Abhi koi entry nahi hai</p>`;
    return;
  }
  
  list.innerHTML = '';
  filtered.sort((a,b)=> new Date(b.date) - new Date(a.date)).forEach(d=>{
    list.innerHTML += `
      <div class="diary-item">
        <div>
          <b>${d.date}</b> - ${d.class} - ${d.subject} <br>
          <span>Topic: ${d.topic}</span>
        </div>
        <div>
          <button onclick="editEntry(${d.id})">✏️ Edit</button>
          <button onclick="deleteEntry(${d.id})" style="background:#d32f2f;">🗑️ Delete</button>
        </div>
      </div>`;
  });
}

// Download as Text
document.getElementById('downloadBtn').onclick = () => {
  let content = document.getElementById('lessonContent').innerText;
  let blob = new Blob([content], {type: 'text/plain;charset=utf-8'});
  let a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `LessonPlan-${document.getElementById('topic').value}.txt`;
  a.click();
}

// Share
document.getElementById('shareBtn').onclick = () => {
  let content = document.getElementById('lessonContent').innerText;
  if(navigator.share) {
    navigator.share({title: `Lesson Plan - ${document.getElementById('topic').value}`, text: content});
  } else { 
    navigator.clipboard.writeText(content);
    alert('Lesson Plan Copy ho gaya!'); 
  }
}

// Headmaster Dashboard
function loadAllDiaries() {
  let div = document.getElementById('allDiaries');
  if(diary.length == 0) {
    div.innerHTML = `<div class="card"><p>Koi teacher diary entry nahi mili</p></div>`;
    return;
  }
  div.innerHTML = '';
  diary.sort((a,b)=> new Date(b.date) - new Date(a.date)).forEach(d=>{
    div.innerHTML += `
      <div class="card">
        <h3>${d.teacher} - ${d.class} - ${d.subject}</h3>
        <p><b>Date:</b> ${d.date} | <b>Topic:</b> ${d.topic}</p>
        <div style="max-height:200px; overflow:auto; border:1px solid #eee; padding:8px;">${d.content}</div>
        <p><b>Remark:</b> <span style="color:#1565c0; font-weight:bold;">${d.remark || 'Pending'}</span></p>
        <button class="remark-btn excellent" onclick="addRemark(${d.id},'Excellent')">Excellent</button>
        <button class="remark-btn good" onclick="addRemark(${d.id},'Good')">Good</button>
        <button class="remark-btn avg" onclick="addRemark(${d.id},'Average')">Average</button>
      </div>`;
  });
}

function addRemark(id, remark) {
  diary = diary.map(d=> d.id==id ? {...d, remark} : d);
  localStorage.setItem('teacherDiary', JSON.stringify(diary));
  loadAllDiaries();
}

function editEntry(id) {
  let d = diary.find(x=>x.id==id);
  document.getElementById('topic').value = d.topic;
  document.getElementById('subject').value = d.subject;
  document.getElementById('classSelect').value = d.class;
  document.getElementById('lessonDate').value = d.date;
  document.getElementById('lessonContent').innerHTML = d.content;
  document.getElementById('lessonOutput').style.display='block';
  editingId = id;
  document.getElementById('saveBtn').innerText = '🔄 Update Diary';
  window.scrollTo(0,0);
}

function deleteEntry(id) {
  if(confirm('Kya aap ye entry delete karna chahte hain?')) {
    diary = diary.filter(x=>x.id!=id);
    localStorage.setItem('teacherDiary', JSON.stringify(diary));
    loadDiary();
  }
}

// Page Load
document.getElementById('lessonDate').valueAsDate = new Date();
loadDiary();
