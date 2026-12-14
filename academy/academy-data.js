/* One persisted Academy database; these projections retain the existing study and progress formats. */
function decodeAcademy(db) {
 const obj=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
 if(!obj(db)||db.schema!==1||db.profile!=='TP00'||!obj(db.edition)||
    typeof db.edition.id!=='string'||typeof db.reviewPolicy!=='string'||
    !obj(db.questions)||!Array.isArray(db.chapters)||!db.chapters.length)throw Error('Neplatná databáze Academy');
 const bank=[],lectureData=[],reviewedQuestions={},flashcardOverrides={},legalReviewNotes={};
 const contentReview={schema:1,policy:db.reviewPolicy,questions:{},chapters:{}};
 for(const [id,row] of Object.entries(db.questions)){
  if(!/^[A-Z]+\d+$/.test(id)||!obj(row)||!obj(row.original)||Object.hasOwn(row.original,'id')||
     !obj(row.study)||!obj(row.review)||row.card!==undefined&&!Array.isArray(row.card)||
     row.note!==undefined&&!obj(row.note))throw Error('Neplatná otázka '+id);
  bank.push({id,...row.original});
  reviewedQuestions[id]=row.study;
  if(row.card)flashcardOverrides[id]=row.card;
  if(row.note)legalReviewNotes[id]=row.note;
  contentReview.questions[id]=row.review;
 }
 for(const row of db.chapters){
  if(!obj(row)||!obj(row.lesson)||!obj(row.review))throw Error('Neplatná kapitola');
  const lesson=row.lesson;
  if(typeof lesson.code!=='string'||!/^[A-Z]+\d+$/.test(lesson.code)||Object.hasOwn(contentReview.chapters,lesson.code)||
     !Array.isArray(lesson.blocks)||!lesson.blocks.length||
     !lesson.blocks.every(b=>obj(b)&&Array.isArray(b.ids)&&b.ids.every(id=>Object.hasOwn(reviewedQuestions,id)))||
     !Array.isArray(lesson.exam)||!lesson.exam.length||
     !lesson.exam.every(item=>obj(item)&&(item.id===undefined||Object.hasOwn(reviewedQuestions,item.id))))throw Error('Neplatná kapitola '+lesson.code);
  lectureData.push(lesson);
  contentReview.chapters[lesson.code]=row.review;
 }
 return {bank,reviewedQuestions,lectureData,flashcardOverrides,legalReviewNotes,contentReview,edition:db.edition};
}
