document.addEventListener('DOMContentLoaded', () => {
    const modalOverlay = document.getElementById('modalOverlay');
    const openModalBtn = document.getElementById('openModalBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const appointmentForm = document.getElementById('appointmentForm');
    const submitBtn = document.getElementById('submitBtn');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    const toastIcon = document.getElementById('toastIcon');

    // Set min dates to today
    const today = new Date().toLocaleDateString('en-CA');
    document.getElementById('dateAppointment').min = today;
    document.getElementById('patientDOB').max = today;


    // Fetch provinces from API
    const provinceSelect = document.getElementById('ProvinceId');
    const fetchProvinces = async () => {
        try {
            const response = await fetch('https://provinces.open-api.vn/api/v2/');
            if (!response.ok) throw new Error('Network response was not ok');
            const provinces = await response.json();

            provinceSelect.innerHTML = '<option value="" disabled selected>Chọn Tỉnh/Thành phố</option>';
            provinces.forEach(p => {
                const option = document.createElement('option');
                option.value = p.codename;
                option.textContent = p.name;
                provinceSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error fetching provinces:', error);
            provinceSelect.innerHTML = '<option value="" disabled selected>Không thể tải dữ liệu</option>';
        }
    };
    fetchProvinces();

    // Modal logic
    const openModal = () => {
        modalOverlay.classList.add('active');
    };

    const closeModal = () => {
        modalOverlay.classList.remove('active');
    };

    openModalBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });

    // Toast notification
    const showToast = (message, isError = false) => {
        toastMessage.textContent = message;
        if (isError) {
            toast.classList.add('error');
            toastIcon.innerHTML = '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>';
        } else {
            toast.classList.remove('error');
            toastIcon.innerHTML = '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>';
        }

        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 4000);
    };

    // Form submission
    appointmentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.innerHTML = 'Đang gửi...';
        submitBtn.disabled = true;

        const patientCode = 'codegapit';
        const phoneInput = document.getElementById('patientPhoneNo');
        const timeInput = document.getElementById('timeAppointment').value;
        let hourAppointment = 0, minuteAppointment = 0;
        if (timeInput) {
            [hourAppointment, minuteAppointment] = timeInput.split(':').map(Number);
        }
        const customerRequest = document.getElementById('customerRequest').value || '';
        const requestNote = document.getElementById('request').value || '';
        const combinedRequest = [customerRequest, requestNote].filter(Boolean).join(' | ') || null;

        const payload = {
            patientCode: patientCode,
            patientName: document.getElementById('patientName').value,
            patientPhoneNo: phoneInput.value,
            patientGender: (document.querySelector('input[name="patientGender"]:checked')?.value === 'true'),
            address: document.getElementById('address').value || null,
            patientDOB: document.getElementById('patientDOB').value,
            dateAppointment: document.getElementById('dateAppointment').value,
            hourAppointment: hourAppointment,
            minuteAppointment: minuteAppointment,
            request: combinedRequest,
            note: document.getElementById('note').value,
            appointmentServicesId: null,
            doctorId: document.getElementById('doctorId').value,
            partnerCode: "gapit",
            ProvinceId: document.getElementById('ProvinceId').value
        };

        try {
            const response = await fetch('https://be-tdhistest.pmr.vn/api/MedicalAppointmentService/AddMedicalAppointment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'ApiOutKey': '85264e0b036d15efed8b15961b92cfdd9ecad7ea47a9caa20c12186bccb45359'
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (response.ok && data.isValid) {
                showToast('Hẹn lịch khám thành công!');
                appointmentForm.reset();
                setTimeout(() => {
                    closeModal();
                }, 1000);
            } else {
                let errorMsg = 'Có lỗi xảy ra khi đặt lịch.';
                if (data.errors && data.errors.length > 0) {
                    errorMsg = data.errors[0].message || data.errors[0];
                }
                showToast(errorMsg, true);
            }
        } catch (error) {
            console.error('Error:', error);
            showToast('Không thể kết nối đến máy chủ. Vui lòng thử lại sau.', true);
        } finally {
            submitBtn.innerHTML = originalBtnText;
            submitBtn.disabled = false;
        }
    });
});
