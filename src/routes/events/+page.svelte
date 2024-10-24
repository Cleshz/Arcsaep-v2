<script lang="ts">
	import Header from '../Navbar/Header.svelte';
	import EventModal from '$lib/Modal/EventModal.svelte';
	import { Modals, closeModal } from 'svelte-modals';
	import { openModal } from 'svelte-modals';

	let showModal = false;
	const ongoing = [
		{
			url:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTcbS_-_ReefLn6YBu1nQCO2Nnmol793vjHbye5mD0dp0Y9fklSH3sZREaB23V2dNIUF8Y&usqp=CAU",
			description:"Coming soon"
		}
		// {
		// 	url: 'https://kh-amrita-iedc.vercel.app/assets/Posters/amritactf.jpg',
		// 	description:
		// 		'Get ready to unleash your inner hacker in our adrenaline-fueled Capture the Flag competition, Hosted by the Department of Computer Science & IT. Dive into a world of cyber challenges, where every byte counts and victory awaits the bold. Register now and join us in the battle for digital supremacy!'
		// },
		// {
		// 	url: 'https://kh-amrita-iedc.vercel.app/assets/Posters/bizblitz.jpg',
		// 	description:
		// 		"Think outside the box and inside the market! Join us for the Department of Computer Science & IT's Biz Blitz, where participants unleash their creativity to market a range of products like never before. From innovative campaigns to captivating strategies, show us your marketing magic and seize the spotlight!"
		// }
	];

	const upcoming = [
		{
			url:"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTcbS_-_ReefLn6YBu1nQCO2Nnmol793vjHbye5mD0dp0Y9fklSH3sZREaB23V2dNIUF8Y&usqp=CAU",
			description:"Coming soon"
		}
		// {
		// 	url: 'https://kh-amrita-iedc.vercel.app/assets/Posters/efootball.jpg',
		// 	description:
		// 		'Get ready to unleash your inner athlete in our electrifying e-football tournament, Hosted by the Department of Computer Science & IT. Dive into the digital arena as you compete in thrilling matches, showcasing your skills and strategic prowess. Every goal counts as you race towards victory and claim your place among the champions. Register now and join us in the journey towards e-football mastery.'
		// },
		// {
		// 	url: 'https://kh-amrita-iedc.vercel.app/assets/Posters/electroforge.jpg',
		// 	description: 'Calling all students from every department! Are you ready to unleash your inner hardware wizard and forge something extraordinary? Join us for Electro Forge, an electrifying hardware assembly competition proudly brought to you by the Department of Computer Science and IT. Get ready to roll up your sleeves, dive into the world of circuits and components, and let your creativity run wild !'
		// }
	];

	const past = [
		{
			url: 'https://media.licdn.com/dms/image/v2/D5622AQHF797dZskAEw/feedshare-shrink_800/feedshare-shrink_800/0/1712909859678?e=1732752000&v=beta&t=32gOn_L0GN_MBllLGvQKuhpq-FQjSvNHjNhFYjulVOU',
			description:
				'Unleash your inner explorer! 🌟 Dive into the world of tech treasure hunting, where every clue leads to an electrifying adventure. 💡 Are you ready to decode, navigate, and conquer? 🔍'
		},
		// {
		// 	url: 'https://kh-amrita-iedc.vercel.app/assets/Posters/xonotic.jpg',
		// 	description:
		// 		"Prepare to enter the virtual arena and battle for supremacy in the *Department of Computer Science & IT*'s Xonotic event! Whether you're a seasoned player or a newcomer, this is your chance to showcase your skills and claim victory !"
		// }
	];
</script>

<Header name="Events" />
<body class="mr-4 mt-4">
	<button
		on:click={() =>
			openModal(EventModal, {
				record: ongoing
			})}><span class="title">Ongoing</span></button
	>
	<button
		on:click={() =>
			openModal(EventModal, {
				record: upcoming
			})}><span class="title"><span class="title">Upcoming</span></span></button
	>
	<button
		on:click={() =>
			openModal(EventModal, {
				record: past
			})}><span class="title">Past</span></button
	>
	<Modals></Modals>
</body>

<style>
	button {
		height: 100vh;
		width: 100%;
		background-attachment: fixed;
		background-repeat: no-repeat;
		background-size: cover;
		display: flex;
		justify-content: center;
		align-items: center;
		font-family: 'Roboto', sans-serif;
		border-radius: 0.375rem;
	}
	button:nth-child(1) {
		background-image: url(/assets/Events/Ongoing.jpg);
	}
	button:nth-child(2) {
		background-image: url(/assets/Events/Upcoming.png);
	}
	button:nth-child(3) {
		background-image: url(/assets/Events/Past.jpg);
	}
	.title {
		font-size: 5rem;
		font-weight: 600;
		color: white;
		text-align: center;
		border: 1px;
		filter: drop-shadow(4px 2px 1px black);
	}
</style>
