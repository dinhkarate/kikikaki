document.addEventListener('DOMContentLoaded', async () => {
    const audio = document.getElementById('audio');
    const fullTranscript = document.getElementById('fullTranscript');
    const segments = document.getElementById('segments');
    
    // So sánh hai đoạn text, bỏ qua dấu câu và khoảng trắng
    function compareText(text1, text2) {
        const normalize = text => text.toLowerCase()
            .replace(/[.,!?]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
        
        const normalized1 = normalize(text1);
        const normalized2 = normalize(text2);
        
        // Tính tỷ lệ giống nhau
        let similarity = 0;
        if (normalized1 === normalized2) {
            similarity = 100;
        } else {
            const words1 = normalized1.split(' ');
            const words2 = normalized2.split(' ');
            const matchingWords = words1.filter(word => words2.includes(word));
            similarity = Math.round((matchingWords.length * 2) / (words1.length + words2.length) * 100);
        }
        return similarity;
    }

    // Thêm chức năng pause/play khi ấn space
    document.addEventListener('keydown', (e) => {
        // Chỉ xử lý khi ấn space và không phải đang nhập text trong input/textarea
        if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
            e.preventDefault(); // Ngăn page scroll
            if (audio.paused) {
                audio.play();
            } else {
                audio.pause();
            }
        }
    });
    
    try {
        const response = await fetch('whisper/transcript.json');
        const data = await response.json();
        
        // Hiển thị transcript đầy đủ
        fullTranscript.textContent = data.full_text;
        
        // Hiển thị từng segment
        data.segments.forEach((segment, index) => {
            const div = document.createElement('div');
            div.className = 'segment';
            div.innerHTML = `
                <div class="segment-header">
                    <span class="timestamp">[${segment.start.toFixed(2)}s - ${segment.end.toFixed(2)}s]</span>
                    <div class="segment-controls">
                        <button class="practice-btn">Luyện tập</button>
                        <button class="show-answer-btn" style="display: none;">Xem đáp án</button>
                        <button class="check-btn" style="display: none;">Kiểm tra</button>
                    </div>
                </div>
                <div class="segment-content">
                    <span class="segment-text">${segment.text}</span>
                    <div class="practice-area" style="display: none;">
                        <textarea class="practice-input" placeholder="Gõ lại nội dung bạn nghe được..."></textarea>
                        <div class="result-feedback" style="display: none;"></div>
                    </div>
                </div>
            `;
            
            // Lấy các elements trong segment
            const practiceBtn = div.querySelector('.practice-btn');
            const showAnswerBtn = div.querySelector('.show-answer-btn');
            const checkBtn = div.querySelector('.check-btn');
            const segmentText = div.querySelector('.segment-text');
            const practiceArea = div.querySelector('.practice-area');
            const practiceInput = div.querySelector('.practice-input');
            const resultFeedback = div.querySelector('.result-feedback');
            
            // Click vào segment hoặc timestamp để nhảy đến thời điểm tương ứng trong audio
            const playSegment = () => {
                audio.currentTime = segment.start;
                audio.play();
            };
            
            // Click vào timestamp
            div.querySelector('.timestamp').addEventListener('click', playSegment);
            
            // Click vào segment text
            div.querySelector('.segment-text').addEventListener('click', playSegment);
            
            // Click vào khoảng trống trong segment-content
            div.querySelector('.segment-content').addEventListener('click', (e) => {
                // Chỉ phát khi click trực tiếp vào segment-content, không phải các element con khác
                if (e.target === div.querySelector('.segment-content')) {
                    playSegment();
                }
            });
            
            // Xử lý nút Luyện tập
            practiceBtn.addEventListener('click', () => {
                segmentText.style.display = 'none';
                practiceArea.style.display = 'block';
                showAnswerBtn.style.display = 'inline-block';
                checkBtn.style.display = 'inline-block';
                practiceBtn.style.display = 'none';
                practiceInput.value = '';
                resultFeedback.style.display = 'none';
                practiceInput.focus();
            });
            
            // Xử lý nút Xem đáp án
            showAnswerBtn.addEventListener('click', () => {
                segmentText.style.display = 'block';
                practiceArea.style.display = 'none';
                showAnswerBtn.style.display = 'none';
                checkBtn.style.display = 'none';
                practiceBtn.style.display = 'inline-block';
            });
            
            // Xử lý nút Kiểm tra
            checkBtn.addEventListener('click', () => {
                const similarity = compareText(segment.text, practiceInput.value);
                resultFeedback.style.display = 'block';
                if (similarity === 100) {
                    resultFeedback.innerHTML = '🎉 Chính xác!';
                    resultFeedback.className = 'result-feedback correct';
                } else {
                    resultFeedback.innerHTML = `📝 Độ chính xác: ${similarity}%<br>Đáp án đúng: "${segment.text}"`;
                    resultFeedback.className = 'result-feedback incorrect';
                }
            });
            
            segments.appendChild(div);
        });
        
        // Highlight segment hiện tại khi audio đang chạy
        audio.addEventListener('timeupdate', () => {
            const currentTime = audio.currentTime;
            const allSegments = document.querySelectorAll('.segment');
            
            allSegments.forEach((segmentDiv, index) => {
                const segment = data.segments[index];
                if (currentTime >= segment.start && currentTime <= segment.end) {
                    segmentDiv.classList.add('active');
                    
                    // Tự động scroll đến segment đang active
                    segmentDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                    segmentDiv.classList.remove('active');
                }
            });
        });
        
    } catch (error) {
        console.error('Error loading transcript:', error);
        fullTranscript.textContent = 'Error loading transcript';
    }
});
const userInput = document.getElementById('userInput');
const result = document.getElementById('result');
const currentTimeSpan = document.getElementById('currentTime');
const durationSpan = document.getElementById('duration');

// Tạo audio element
const audio = new Audio(sampleData.audio);

// Format thời gian từ giây sang mm:ss
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// Cập nhật thời gian audio
audio.addEventListener('timeupdate', () => {
    currentTimeSpan.textContent = formatTime(audio.currentTime);
});

audio.addEventListener('loadedmetadata', () => {
    durationSpan.textContent = formatTime(audio.duration);
});

// Xử lý sự kiện play/pause
playButton.addEventListener('click', () => {
    if (audio.paused) {
        audio.play();
        playButton.querySelector('.play-icon').textContent = '⏸';
    } else {
        audio.pause();
        playButton.querySelector('.play-icon').textContent = '▶';
    }
});

// Reset play button khi audio kết thúc
audio.addEventListener('ended', () => {
    playButton.querySelector('.play-icon').textContent = '▶';
});

// Kiểm tra đáp án
function checkAnswer() {
    const userText = userInput.value.trim().toLowerCase();
    const correctText = sampleData.text.toLowerCase();
    
    // Tính độ chính xác
    const accuracy = calculateAccuracy(userText, correctText);
    
    result.classList.remove('hidden');
    if (accuracy === 100) {
        result.classList.remove('error');
        result.classList.add('success');
        result.textContent = 'Tuyệt vời! Bạn đã chép chính xác 100%';
    } else {
        result.classList.remove('success');
        result.classList.add('error');
        result.textContent = `Độ chính xác: ${accuracy}%. Hãy thử lại!`;
    }
}

// Tính toán độ chính xác
function calculateAccuracy(userText, correctText) {
    if (userText === correctText) return 100;
    
    let correct = 0;
    const words = correctText.split(' ');
    const userWords = userText.split(' ');
    
    words.forEach((word, index) => {
        if (userWords[index] === word) {
            correct++;
        }
    });
    
    return Math.round((correct / words.length) * 100);
}

// Xử lý sự kiện kiểm tra
checkButton.addEventListener('click', checkAnswer);

// Xử lý sự kiện hiện đáp án
showAnswerButton.addEventListener('click', () => {
    result.classList.remove('hidden', 'success', 'error');
    result.textContent = `Đáp án: ${sampleData.text}`;
});
