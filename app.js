// Your web app's Firebase configuration
var firebaseConfig = {
  apiKey: "AIzaSyBQLon5qD1ISP3r36DWed79JQL0VmZnNWs",
  authDomain: "quiz-61521.firebaseapp.com",
  projectId: "quiz-61521",
  storageBucket: "quiz-61521.firebasestorage.app",
  messagingSenderId: "929627793489",
  appId: "1:929627793489:web:f2cee0d4372b9bcc6d3070"
};

// Initialize Firebase
var app = firebase.initializeApp(firebaseConfig);
var db = firebase.database();
var auth = firebase.auth();

// Generate a unique user ID for session
const userId = "user_" + Date.now();

var questions = [
  { question: "Q1: HTML Stands for?", option1: "Hyper Text Markup Language", option2: "Hyper Tech Markup Language", option3: "Hyper Touch Markup Language", corrAnswer: "Hyper Text Markup Language" },
  { question: "CSS Stands for", option1: "Cascoding Style Sheets", option2: "Cascading Style Sheets", option3: "Cascating Style Sheets", corrAnswer: "Cascading Style Sheets" },
  { question: "Which tag is used for most large heading", option1: "<h6>", option2: "<h2>", option3: "<h1>", corrAnswer: "<h1>" },
  { question: "Which tag is used to make element unique ", option1: "id", option2: "class", option3: "label", corrAnswer: "id" },
  { question: "Any element assigned with id, can be get in css ", option1: "by # tag", option2: "by @ tag", option3: "by & tag", corrAnswer: "by # tag" },
  { question: "CSS can be used with ______ methods ", option1: "8", option2: "3", option3: "4", corrAnswer: "3" },
  { question: "In JS variable types are ____________ ", option1: "6", option2: "3", option3: "8", corrAnswer: "8" },
  { question: "In array we can use key name and value ", option1: "True", option2: "False", option3: "None of above", corrAnswer: "False" },
  { question: "toFixed() is used to define length of decimal ", option1: "True", option2: "False", option3: "None of above", corrAnswer: "True" },
  { question: "push() method is used to add element in the start of array ", option1: "True", option2: "False", option3: "None of above", corrAnswer: "False" }
];

var quesElement = document.getElementById("ques");
var option1 = document.getElementById("opt1");
var option2 = document.getElementById("opt2");
var option3 = document.getElementById("opt3");
var nextBtn = document.getElementById("btn");
var index = 0;
var score = 0;
var min = 1;
var sec = 59;
var timerInterval;

// ---------------- TIMER ----------------
function timer() {
  var pElement = document.getElementById("time");
  pElement.innerHTML = `${min}:${sec < 10 ? "0" + sec : sec}`;
  sec--;
  if (sec < 0) {
    min--;
    sec = 59;
    if (min < 0) {
      nextQuestion();
    }
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  min = 1;
  sec = 59;
  timerInterval = setInterval(timer, 1000);
}

// ---------------- QUIZ LOGIC ----------------
function nextQuestion() {
  var allInputs = document.getElementsByTagName("input");
  var selectedOption = null;

  // find which option is selected
  for (var i = 0; i < allInputs.length; i++) {
    if (allInputs[i].checked) {
      var userSelectedValue = allInputs[i].value;
      selectedOption = questions[index]["option" + userSelectedValue];
      allInputs[i].checked = false;
    }
  }

  // store selected answer in Firebase
  if (selectedOption) {
    firebase.database().ref("responses/" + userId + "/Q" + (index + 1)).set({
      question: questions[index].question,
      answer: selectedOption
    });
  }

  // check answer and update score
  if (selectedOption === questions[index].corrAnswer) {
    score++;
  }

  index++;

  // if quiz finished
  if (index === questions.length) {
    clearInterval(timerInterval);

    // store final score in Firebase
    firebase.database().ref("responses/" + userId + "/score").set(score);

  // calculate percentage
let percentage = (score / questions.length) * 100;

// store final score in Firebase
firebase.database().ref("responses/" + userId + "/score").set(score);

// show alert based on score
if (percentage < 50) {
  Swal.fire({
    title: "Fail ",
    text: `You scored ${percentage.toFixed(2)}%. Better luck next time!`,
    icon: "error",
    confirmButtonColor: "#d33",
  });
} else {
  Swal.fire({
    title: "Good Job ",
    text: `You scored ${percentage.toFixed(2)}%! Keep it up!`,
    icon: "success",
    confirmButtonColor: "#3085d6",
  });
}

    return;
  }

  // show next question
  quesElement.innerText = questions[index].question;
  option1.innerText = questions[index].option1;
  option2.innerText = questions[index].option2;
  option3.innerText = questions[index].option3;

  nextBtn.disabled = true;
  resetTimer();
}

function trigger() {
  nextBtn.disabled = false;
}

// start quiz
function startQuiz() {
  quesElement.innerText = questions[index].question;
  option1.innerText = questions[index].option1;
  option2.innerText = questions[index].option2;
  option3.innerText = questions[index].option3;
  nextBtn.disabled = true;
  resetTimer();
}

startQuiz();


 // ---------------- AUTH ----------------
  function signup() {
    var email = document.getElementById("email").value;
    var password = document.getElementById("password").value;
    auth.createUserWithEmailAndPassword(email, password)
      .then(function (userCredential) {
        Swal.fire("Signup Successful!", "Welcome " + userCredential.user.email, "success");
        startQuiz();
      })
      .catch(function (error) {
        Swal.fire("Error", error.message, "error");
      });
  }

  function login() {
    var email = document.getElementById("email").value;
    var password = document.getElementById("password").value;
    auth.signInWithEmailAndPassword(email, password)
      .then(function (userCredential) {
        Swal.fire("Login Successful!", "Welcome back " + userCredential.user.email, "success");
        startQuiz();
      })
      .catch(function (error) {
        Swal.fire("Error", error.message, "error");
      });
  }

  function googleLogin() {
    var provider = new firebase.auth.GoogleAuthProvider();
    auth.signInWithPopup(provider)
      .then(function (result) {
        var user = result.user;
        Swal.fire("Welcome!", "Signed in as " + user.displayName, "success");
        startQuiz();
      })
      .catch(function (error) {
        Swal.fire("Error", error.message, "error");
      });
  }

  auth.onAuthStateChanged(function (user) {
    if (user) {
      console.log("User logged in:", user.email);
    } else {
      console.log("User logged out");
    }});