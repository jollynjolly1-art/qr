document.addEventListener('DOMContentLoaded', () => {
    const qrForm = document.getElementById('qrForm');
    const urlInput = document.getElementById('urlInput');
    const inputCard = document.getElementById('inputCard');
    const qrCard = document.getElementById('qrCard');
    const qrWrapper = document.getElementById('qrWrapper');
    const qrcodeContainer = document.getElementById('qrcode');

    // 폼 제출 이벤트 처리
    qrForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let url = urlInput.value.trim();
        if (!url) return;

        // URL 프로토콜 자동 완성 (http:// 나 https:// 가 없는 경우 기본적으로 https:// 추가)
        if (!/^https?:\/\//i.test(url)) {
            url = 'https://' + url;
            urlInput.value = url; // 입력창에도 적용
        }

        // 이전 QR코드 내용 제거
        qrcodeContainer.innerHTML = '';

        try {
            // 캔버스 엘리먼트 생성
            const canvas = document.createElement('canvas');
            qrcodeContainer.appendChild(canvas);

            // QR코드 생성 (크기 256x256, 오류 복원 레벨 H로 설정하여 선명하고 안정적으로 생성)
            QRCode.toCanvas(canvas, url, {
                width: 256,
                margin: 0, // 외부 여백은 CSS에서 관리하므로 0 설정
                color: {
                    dark: '#000000',
                    light: '#ffffff'
                },
                errorCorrectionLevel: 'H'
            }, (error) => {
                if (error) {
                    console.error('QR 코드 생성 중 오류가 발생했습니다:', error);
                    alert('QR 코드를 생성하는 데 실패했습니다. 올바른 URL인지 확인해 주세요.');
                    return;
                }

                // 입력창 하단 이동 및 QR코드 카드 활성화 (애니메이션 시작)
                inputCard.classList.add('shifted');
                qrCard.classList.add('active');
            });

        } catch (error) {
            console.error('QR 코드 생성 중 오류가 발생했습니다:', error);
            alert('QR 코드를 생성하는 데 실패했습니다. 올바른 URL인지 확인해 주세요.');
        }
    });

    // QR코드 클릭 시 JPG 다운로드 처리
    qrWrapper.addEventListener('click', () => {
        // node-qrcode가 생성한 canvas 요소를 찾음
        const canvas = qrcodeContainer.querySelector('canvas');

        if (canvas) {
            downloadCanvasAsJpg(canvas);
        } else {
            alert('QR 코드가 아직 생성되지 않았거나 다운로드할 수 없는 상태입니다.');
        }
    });

    /**
     * Canvas를 JPG로 다운로드합니다.
     * JPG는 투명 배경을 지원하지 않으므로 흰색 배경을 채워 저장해야 QR 코드가 깨지지 않습니다.
     * @param {HTMLCanvasElement} sourceCanvas 원본 캔버스
     * @param {HTMLImageElement} [sourceImage] 원본 이미지 (선택 사항)
     */
    function downloadCanvasAsJpg(sourceCanvas, sourceImage = null) {
        // 여백을 포함하여 저장하기 위한 새 캔버스 생성 (20px 패딩)
        const exportCanvas = document.createElement('canvas');
        const padding = 20;
        
        const width = (sourceImage ? sourceImage.width : sourceCanvas.width) + padding * 2;
        const height = (sourceImage ? sourceImage.height : sourceCanvas.height) + padding * 2;
        
        exportCanvas.width = width;
        exportCanvas.height = height;
        const ctx = exportCanvas.getContext('2d');

        // 1. 배경을 흰색으로 채움 (JPG의 검은색 배경 변환 이슈 방지)
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);

        // 2. 원본 QR 코드를 중앙에 그림
        if (sourceImage) {
            ctx.drawImage(sourceImage, padding, padding);
        } else {
            ctx.drawImage(sourceCanvas, padding, padding);
        }

        try {
            // 3. JPG 포맷의 Data URL 생성 (품질 0.95)
            const dataUrl = exportCanvas.toDataURL('image/jpeg', 0.95);
            
            // 4. 가상 링크 요소를 생성해 다운로드 트리거
            const downloadLink = document.createElement('a');
            downloadLink.href = dataUrl;
            
            // 저장할 파일명 설정 (URL의 도메인 등을 활용하면 좋으나, 기본 명칭으로 설정)
            downloadLink.download = `smart-qr-${Date.now()}.jpg`;
            
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
        } catch (error) {
            console.error('이미지 다운로드 중 오류 발생:', error);
            alert('보안 정책 또는 브라우저 제한으로 인해 다운로드가 실패했습니다.');
        }
    }
});
