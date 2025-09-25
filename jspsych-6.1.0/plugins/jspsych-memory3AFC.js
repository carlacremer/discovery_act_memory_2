jsPsych.plugins["memory3AFC"] = (function() {

	var plugin = {};

	plugin.info = {
		name: 'memory3AFC',

		parameters: {
			options: {
				type: jsPsych.plugins.parameterType.STRING,
				pretty_name: "Options",
				default: [                   
                    'assets/memoryOptions/impossible/c.png',
                    'assets/memoryOptions/real/a.png'
				],
                description: 'The correct response is always last'
            }
	  }
	}

	plugin.trial = function(display_element, trial) {

		display_element.innerHTML = '';
        

		let sketch = function(p) {

            let hoveredOption = NaN; // Which option is hovered
            let response = NaN;      // Which option was clicked
            let trial_data = {};     // Data to record
            let imgSize = 100;       // Keep image size global
            let spacing = 20;
            window.RT = Infinity
            window.trial_data = {};
		
		//sketch setup

        p.preload = function() {
            trial.options = trial.options.map(p.loadImage);
          }

		p.setup = function() {
			p.createCanvas(p.windowWidth, p.windowHeight);
			p.imageMode(p.CENTER);
            p.rectMode(p.CENTER); // Needed for correct frame drawing
            p.textAlign(p.CENTER, p.TOP); // center-align text horizontally, align to top vertically
            p.textSize(20); // adjust text size if you want
            initializeTrial();
            window.start_time = p.millis();
		}

        function initializeTrial() {
            // Prepare shuffled options
            trial.shuffledOptions = trial.options.map((img, idx) => ({
              img: img,
              isCorrect: (idx === 1) // last one is the correct one
            }));
        
            // Shuffle
            trial.shuffledOptions = p.shuffle(trial.shuffledOptions);
        
            // Find new correct index
            trial.correctIndex = trial.shuffledOptions.findIndex(opt => opt.isCorrect);
          }

		//organize everything in one sequence
		p.draw = function() {

			if ((p.millis()-window.start_time)<window.RT+750) {
                p.background(255);


                let spacing = 40; // space between images
                let imgSize = 200; // size of each square image
                let totalWidth = 2 * imgSize + 2 * spacing;
                let startX = (p.width - totalWidth) / 2 + imgSize / 2; // center the first image
                let centerY = p.height / 2; // center vertically

                hoveredOption = NaN; // Reset hover tracking each frame

                for (let i = 0; i < trial.options.length; i++) {
                    let centerX = startX + i * (imgSize + spacing);

                    // Check if the mouse is inside this image's square
                    if (p.abs(p.mouseX - centerX) < imgSize / 2 && p.abs(p.mouseY - centerY) < imgSize / 2) {
                        hoveredOption = i;
                    }

                    // Draw the image
                    p.image(trial.shuffledOptions[i].img, centerX, centerY, imgSize, imgSize);
                }

                // Draw blue frame if hovering
                if (!isNaN(hoveredOption) && (window.RT==Infinity)) {
                    let centerX = startX + hoveredOption * (imgSize + spacing);
                    p.stroke(0, 0, 255);
                    p.strokeWeight(4);
                    p.noFill();
                    p.rect(centerX, centerY, imgSize, imgSize);
                }

                // Feedback
                // if ((window.RT<Infinity) && (window.trial_data.correct)) {
                //     let centerX = startX + response * (imgSize + spacing);
                //     p.stroke(0, 255, 0);
                //     p.strokeWeight(5);
                //     p.noFill();
                //     p.rect(centerX, centerY, imgSize, imgSize);
                // } else if (((window.RT<Infinity) & !(window.trial_data.correct))) {

                //     centerX = startX + window.trial_data.correct_response * (imgSize + spacing);
                //     p.stroke(0, 255, 0);
                //     p.strokeWeight(5);
                //     p.noFill();
                //     p.rect(centerX, centerY, imgSize, imgSize);
                // }



                // Draw the text below
                p.noStroke();
                p.fill(0);
                p.text("Which arrangement of black cards follows the rule?", p.width / 2, centerY + imgSize / 2 + 30);

            } else {
                p.remove()
                jsPsych.finishTrial(window.trial_data);
            }

        }

        p.mousePressed = () => {
            if (!isNaN(hoveredOption)) {
              response = hoveredOption;
              window.RT = p.millis()-window.start_time;
              window.trial_data = {
                response: response,
                correct_response: trial.correctIndex,
                correct: (response === trial.correctIndex),
                RT: window.RT
              };
              console.log(trial_data); // Log it for now; later you can send it to your data collection
            }
          };

		};

		// start sketch!
		let myp5 = new p5(sketch);

}

//Return plugin object which contains the trial
return plugin;
})();
